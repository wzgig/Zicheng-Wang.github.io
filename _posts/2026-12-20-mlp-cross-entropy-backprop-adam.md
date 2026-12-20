---
layout: distill
title: 从前向计算到参数更新：多层感知机、交叉熵、反向传播与 Adam
description: 从统一的数学框架出发，逐步推导多层感知机、交叉熵损失、反向传播和 Adam 优化算法。
date: 2026-12-20
lang: zh-CN
authors:
- name: Zicheng Wang
  affiliations:
    name: 学习笔记
categories: tutorial
tags:
- machine-learning
- deep-learning
- mathematics
- neural-networks
featured: true
mermaid:
  enabled: true
  zoomable: true
bibliography: mlp-four-algorithms.bib
toc:
- name: 先建立全局地图
- name: 预备知识
- name: 一、多层感知机
  subsections:
  - name: 从单个神经元开始
  - name: 一般的 MLP 公式
  - name: 为什么必须有非线性
  - name: 激活函数与梯度流
  - name: 表达能力不等于可训练性
- name: 二、交叉熵损失函数
  subsections:
  - name: logits、softmax 与概率
  - name: 交叉熵的定义
  - name: 交叉熵、负对数似然与 KL 散度
  - name: softmax 加交叉熵的梯度
  - name: 二分类与多标签分类
  - name: 数值稳定性
- name: 三、反向传播
  subsections:
  - name: 为什么梯度决定更新方向
  - name: 两层 MLP 的完整推导
  - name: 多层网络的递推公式
  - name: 计算图与反向模式自动微分
  - name: 梯度消失与梯度爆炸
- name: 四、Adam 优化算法
  subsections:
  - name: 从 SGD 到自适应更新
  - name: Adam 的完整公式
  - name: 偏置修正的推导
  - name: Adam 的直观解释
  - name: 一个标量数值例子
  - name: 边界与实践注意事项
- name: 五、一次完整训练迭代
- name: 六、常见误区与检查清单
- name: 附录：符号表与资料
related_posts: false
giscus_comments: false
_styles: "\n          .distill d-article { overflow-wrap: anywhere; }\n          .distill\
  \ d-title h1 { text-wrap: balance; }\n          .distill d-article :is(h2,h3) {\
  \ scroll-margin-top: 5rem; }\n          .distill d-article > * { min-width: 0; }\n\
  \          .distill d-article table, .distill mjx-container[display=\"true\"],\n\
  \          .distill .katex-display { display: block; max-width: 100%; overflow-x:\
  \ auto; padding-block: .4rem; }\n          .distill d-article > d-abstract { display:\
  \ block; border-left: 3px solid var(--global-theme-color); padding-left: 1em; }\n\
  \        "
---

<d-abstract>
<p>这篇文章把四个经常一起出现、但职责完全不同的概念放到同一条数学链上：多层感知机负责定义函数，交叉熵负责定义目标，反向传播负责计算梯度，Adam 负责利用梯度更新参数。全文从单个神经元和线性分类器开始，逐步推导 softmax 交叉熵的 <em>p-y</em> 梯度、隐藏层误差递推、Adam 的一阶与二阶矩以及偏置修正，最后用一个带 ReLU 隐藏层的例子完成一次前向、反向和更新。</p>
</d-abstract>

<h2 id="先建立全局地图">先建立全局地图</h2>

这四个词经常被并列称为“神经网络的四个算法”，但它们其实不在同一层次。

| 名称 | 数学角色 | 它解决的问题 |
|:---|:---|:---|
| 多层感知机（MLP） | 模型结构 | 输入如何变成输出？ |
| 交叉熵损失 | 目标函数 | 什么叫预测得好？ |
| 反向传播 | 梯度计算方法 | 每个参数对损失负责多少？ |
| Adam | 优化器 | 梯度每一步应该怎样被使用？ |

训练过程可以画成：

```mermaid
flowchart TD
    A["输入 x 与标签 y"] --> B["MLP 前向计算"]
    B --> C["输出 logits z"]
    C --> D["Softmax 与交叉熵得到 L"]
    D --> E["反向传播得到梯度"]
    E --> F["Adam 更新参数"]
```

对数据集 $$ \{(x_i,y_i)\}_{i=1}^N $$，训练目标是：

$$
\theta^*=\arg\min_\theta J(\theta),
\qquad
J(\theta)=\frac1N\sum_{i=1}^{N}\ell\bigl(f_\theta(x_i),y_i\bigr).
$$

这里 $$ f_\theta $$ 是 MLP，$$ \ell $$ 是交叉熵，反向传播计算 $$ \nabla_\theta J $$，Adam 根据这个梯度生成参数更新量。历史上，Rumelhart、Hinton 和 Williams 的工作把“前向计算—误差反向传播—根据梯度调整权重”组织成了可训练的分层网络方法。<d-cite key="rumelhart1986backprop"></d-cite>

<h2 id="预备知识">预备知识</h2>

### 标量、向量和矩阵

本文主要使用列向量约定：

$$
x\in\mathbb R^d,
\qquad w\in\mathbb R^d,
\qquad w^\top x\in\mathbb R.
$$

矩阵 $$ W\in\mathbb R^{m\times d} $$ 乘以向量 $$ x\in\mathbb R^d $$ 后得到 $$ Wx\in\mathbb R^m $$。批量实现通常把样本放在矩阵的行中；这只是记号方向不同，数学内容不变。

### 梯度与下降方向

若目标函数是标量 $$ J(\theta) $$，其梯度为：

$$
\nabla_\theta J=
\begin{bmatrix}
\partial J/\partial\theta_1\\
\vdots\\
\partial J/\partial\theta_n
\end{bmatrix}.
$$

一阶泰勒展开为：

$$
J(\theta+\Delta)\approx J(\theta)+\nabla_\theta J^\top\Delta.
$$

令 $$ \Delta=-\eta\nabla_\theta J $$，则：

$$
J(\theta+\Delta)\approx J(\theta)-\eta\|\nabla_\theta J\|_2^2.
$$

这解释了为什么负梯度是局部下降方向。优化器的区别，主要在于它如何平滑、缩放和组合这个梯度。

### 链式法则

如果 $$ u=f(v) $$，$$ L=g(u) $$，则：

$$
\frac{\partial L}{\partial v}
=
\frac{\partial L}{\partial u}
\frac{\partial u}{\partial v}.
$$

神经网络把许多简单函数串起来。反向传播做的事情，就是从损失开始，按照反方向重复应用链式法则。

---

<h2 id="一-多层感知机">一、多层感知机</h2>

<h3 id="从单个神经元开始">从单个神经元开始</h3>

一个神经元先做仿射变换，再过激活函数：

$$
z=w^\top x+b,
\qquad
a=\phi(z).
$$

其中 $$ w $$ 控制特征权重，$$ b $$ 平移决策边界，$$ \phi $$ 提供非线性。

如果使用阶跃函数，神经元相当于线性分类器：

$$
\hat y=
\begin{cases}
1,&w^\top x+b>0,\\
0,&w^\top x+b\le0.
\end{cases}
$$

这只能用一个超平面分割输入空间。经典 XOR 的四个点为：

$$
(0,0)\mapsto0,\quad(0,1)\mapsto1,\quad(1,0)\mapsto1,\quad(1,1)\mapsto0.
$$

它们无法被一条直线正确分开。D2L 给出了这四个点以及线性不可分的代数反证。<d-cite key="d2lmlp"></d-cite>

<h3 id="一般的-mlp-公式">一般的 MLP 公式</h3>

令 $$ a^{(0)}=x $$，第 $$ l $$ 层为：

$$
z^{(l)}=W^{(l)}a^{(l-1)}+b^{(l)},
$$

$$
a^{(l)}=\phi_l\bigl(z^{(l)}\bigr).
$$

分类网络的最后一层通常保留为线性输出：

$$
z^{(L)}=W^{(L)}a^{(L-1)}+b^{(L)}.
$$

这个 $$ z^{(L)} $$ 是 logits，随后交给 softmax。若第 $$ l $$ 层输入和输出维度分别为 $$ n_{l-1} $$、$$ n_l $$，则：

$$
W^{(l)}\in\mathbb R^{n_l\times n_{l-1}},
\qquad b^{(l)}\in\mathbb R^{n_l},
$$

参数数量为：

$$
n_l n_{l-1}+n_l=n_l(n_{l-1}+1).
$$

一个隐藏层的批量矩阵形式是：

$$
H=\phi(XW^{(1)}+b^{(1)}),
\qquad
O=HW^{(2)}+b^{(2)}.
$$

偏置沿 batch 维广播，激活逐元素作用于矩阵。<d-cite key="d2lmlp,goodfellow2016deep"></d-cite>

<h3 id="为什么必须有非线性">为什么必须有非线性</h3>

如果没有激活函数，即 $$ \phi(z)=z $$，则：

$$
H=XW^{(1)}+b^{(1)},
$$

$$
O=HW^{(2)}+b^{(2)}
=XW^{(1)}W^{(2)}+b^{(1)}W^{(2)}+b^{(2)}.
$$

令 $$ W=W^{(1)}W^{(2)} $$、$$ b=b^{(1)}W^{(2)}+b^{(2)} $$，就得到 $$ O=XW+b $$。因此，任意多层线性层叠加仍然只是一个仿射变换；真正增加表达能力的是非线性激活。<d-cite key="d2lmlp"></d-cite>

### 用 ReLU 构造 XOR

$$
\operatorname{ReLU}(z)=\max(0,z).
$$

取：

$$
W^{(1)}=\begin{pmatrix}1&1\\1&1\end{pmatrix},
\qquad b^{(1)}=(0,-1),
$$

$$
 w^{(2)}=(1,-2),
\qquad b^{(2)}=0.
$$

令 $$ s=x_1+x_2 $$，则：

$$
h_1=\operatorname{ReLU}(s),
\qquad h_2=\operatorname{ReLU}(s-1),
\qquad o=h_1-2h_2.
$$

| 输入 | $$ s $$ | $$ h_1 $$ | $$ h_2 $$ | 输出 |
|:---:|---:|---:|---:|---:|
| $$ (0,0) $$ | 0 | 0 | 0 | 0 |
| $$ (0,1) $$ | 1 | 1 | 0 | 1 |
| $$ (1,0) $$ | 1 | 1 | 0 | 1 |
| $$ (1,1) $$ | 2 | 2 | 1 | 0 |

隐藏层先把输入空间重新表示，输出层再在新的隐藏空间中用简单的线性规则完成分类。这是表示学习的最小例子。

<h3 id="激活函数与梯度流">激活函数与梯度流</h3>

ReLU 的导数为：

$$
\operatorname{ReLU}'(z)=
\begin{cases}1,&z>0,\\0,&z<0.\end{cases}
$$

在 $$ z=0 $$ 处通常选用一个次梯度，工程实现常取 0。

Sigmoid 及其导数为：

$$
\sigma(z)=\frac1{1+e^{-z}},
\qquad
\sigma'(z)=\sigma(z)(1-\sigma(z))\le\frac14.
$$

Tanh 的导数为：

$$
\frac{d}{dz}\tanh(z)=1-\tanh^2(z).
$$

隐藏层权重梯度含有局部斜率：

$$
\frac{\partial L}{\partial w_{ij}}
=
\frac{\partial L}{\partial h_j}\phi'(z_j)x_i.
$$

因此 sigmoid/tanh 在饱和区会削弱梯度，ReLU 在正半轴保持斜率 1，但可能出现死亡神经元。<d-cite key="d2lmlp"></d-cite>

<h3 id="表达能力不等于可训练性">表达能力不等于可训练性</h3>

通用逼近定理说明，在适当条件下，单隐藏层网络只要足够宽，就可以在紧集上逼近任意连续函数。但它只说明“存在一组参数”，并不说明梯度下降一定找到它，也不保证有限样本上的泛化能力。网络仍然可能受到初始化、非凸优化、梯度消失和过拟合影响。<d-cite key="d2lmlp"></d-cite>

---

<h2 id="二-交叉熵损失函数">二、交叉熵损失函数</h2>

<h3 id="logits-softmax-与概率">logits、softmax 与概率</h3>

MLP 最后一层输出 logits：

$$
z=(z_1,\dots,z_C)\in\mathbb R^C.
$$

logits 可以是任意实数，并不要求非负或加和为 1。softmax 将其变成概率：

$$
p_k=\frac{e^{z_k}}{\sum_{j=1}^{C}e^{z_j}}.
$$

因此 $$ p_k\ge0 $$，并且 $$ \sum_kp_k=1 $$。logits 是模型直接产生的数值，概率是对 logits 归一化之后的解释。

softmax 对整体平移不敏感：

$$
\operatorname{softmax}(z)=\operatorname{softmax}(z+c\mathbf 1).
$$

<h3 id="交叉熵的定义">交叉熵的定义</h3>

若真实分布为 $$ q $$，预测分布为 $$ p $$，交叉熵是：

$$
H(q,p)=-\sum_{k=1}^{C}q_k\log p_k.
$$

普通单标签分类使用 one-hot 标签。若正确类别为 $$ c $$，则 $$ q_c=1 $$，其他分量为 0，于是：

$$
\ell=-\log p_c.
$$

正确类别概率越高，损失越小；如果模型非常自信地预测错误类别，损失会很大。

<h3 id="交叉熵-负对数似然与-kl-散度">交叉熵、负对数似然与 KL 散度</h3>

假设模型定义条件概率 $$ p_\theta(y\mid x) $$。最大似然估计最大化：

$$
\prod_{i=1}^N p_\theta(y_i\mid x_i).
$$

取对数并转成最小化问题：

$$
J(\theta)=-\sum_{i=1}^{N}\log p_\theta(y_i\mid x_i).
$$

这就是负对数似然；对于分类的 one-hot 标签，它就是交叉熵。Goodfellow 等人指出，现代神经网络通常根据最大似然构造代价函数，而负对数似然与交叉熵是同一个训练目标的两种表述。<d-cite key="goodfellow2016deep"></d-cite>

信息论中还有：

$$
H(q,p)=H(q)+D_{\mathrm{KL}}(q\|p).
$$

真实分布 $$ q $$ 固定时，$$ H(q) $$ 与模型参数无关，所以最小化交叉熵等价于最小化：

$$
D_{\mathrm{KL}}(q\|p).
$$

也就是说，交叉熵在让模型分布接近真实分布。<d-cite key="cs231nsoftmax"></d-cite>

<h3 id="softmax-加交叉熵的梯度">softmax 加交叉熵的梯度</h3>

由 softmax：

$$
\log p_k=z_k-\log\sum_j e^{z_j}.
$$

代入交叉熵，并假设 $$ \sum_kq_k=1 $$：

$$
\ell
=-\sum_kq_kz_k+\log\sum_je^{z_j}.
$$

对 $$ z_r $$ 求导：

$$
\frac{\partial\ell}{\partial z_r}
=-q_r+\frac{e^{z_r}}{\sum_je^{z_j}}
=p_r-q_r.
$$

因此：

$$
\boxed{\nabla_z\ell=p-q.}
$$

对于 one-hot 标签：

$$
\boxed{\nabla_z\ell=p-y.}
$$

这个结果可以直接解释：正确类的梯度为 $$ p_c-1<0 $$，梯度下降会提高正确类的 logit；错误类的梯度为 $$ p_k>0 $$，梯度下降会降低错误类的 logit。

<h3 id="二分类与多标签分类">二分类与多标签分类</h3>

二分类使用 sigmoid：

$$
 p=\sigma(z)=\frac1{1+e^{-z}}.
$$

二元交叉熵为：

$$
\ell=-y\log p-(1-y)\log(1-p).
$$

由于 $$ \sigma'(z)=p(1-p) $$，可得：

$$
\frac{d\ell}{dz}=p-y.
$$

如果一个样本可以同时拥有多个标签，就不能用一个互斥的 softmax。应对每个标签独立使用 sigmoid 和 BCE：

$$
\ell=-\sum_{k=1}^{C}
\left[y_k\log p_k+(1-y_k)\log(1-p_k)\right].
$$

判断标准是：互斥多类使用 softmax；独立多标签使用多个 sigmoid。

<h3 id="数值稳定性">数值稳定性</h3>

直接计算 $$ e^{z_k} $$ 可能溢出。令 $$ m=\max_kz_k $$，则：

$$
\log\sum_ke^{z_k}
=m+\log\sum_ke^{z_k-m}.
$$

因为 $$ z_k-m\le0 $$，这种 log-sum-exp 写法更稳定。实践中应优先使用接受 logits 的交叉熵函数，而不是先手动 softmax 再取对数。CS231n 也明确展示了减去最大 logit 的稳定化技巧。<d-cite key="cs231nsoftmax"></d-cite>

---

<h2 id="三-反向传播">三、反向传播</h2>

<h3 id="为什么梯度决定更新方向">为什么梯度决定更新方向</h3>

由一阶泰勒展开：

$$
J(\theta+\Delta)
\approx J(\theta)+\nabla_\theta J^\top\Delta.
$$

固定 $$ \|\Delta\|_2 $$ 时，使右侧最小的方向是 $$ -\nabla_\theta J $$。反向传播的工作是精确算出这个梯度；它本身不决定最终步长。

<h3 id="两层-mlp-的完整推导">两层 MLP 的完整推导</h3>

考虑：

$$
z^{(1)}=W^{(1)}x+b^{(1)},
\qquad h=\phi(z^{(1)}),
$$

$$
z^{(2)}=W^{(2)}h+b^{(2)},
\qquad p=\operatorname{softmax}(z^{(2)}),
$$

$$
L=-y^\top\log p.
$$

输出层误差为：

$$
\delta^{(2)}
\equiv\frac{\partial L}{\partial z^{(2)}}=p-y.
$$

因为 $$ z^{(2)}=W^{(2)}h+b^{(2)} $$，所以：

$$
\frac{\partial L}{\partial W^{(2)}}=\delta^{(2)}h^\top,
\qquad
\frac{\partial L}{\partial b^{(2)}}=\delta^{(2)}.
$$

把误差传回隐藏层：

$$
\frac{\partial L}{\partial h}=(W^{(2)})^\top\delta^{(2)},
$$

$$
\delta^{(1)}
\equiv\frac{\partial L}{\partial z^{(1)}}
=\left((W^{(2)})^\top\delta^{(2)}\right)\odot\phi'(z^{(1)}).
$$

隐藏层参数梯度为：

$$
\frac{\partial L}{\partial W^{(1)}}=\delta^{(1)}x^\top,
\qquad
\frac{\partial L}{\partial b^{(1)}}=\delta^{(1)}.
$$

<h3 id="多层网络的递推公式">多层网络的递推公式</h3>

一般地：

$$
z^{(l)}=W^{(l)}a^{(l-1)}+b^{(l)},
\qquad a^{(l)}=\phi_l(z^{(l)}).
$$

定义：

$$
\delta^{(l)}=\frac{\partial L}{\partial z^{(l)}}.
$$

输出层先计算 $$ \delta^{(L)} $$，然后从后往前递推：

$$
\boxed{
\delta^{(l)}
=\left(W^{(l+1)}\right)^\top\delta^{(l+1)}
\odot\phi_l'(z^{(l)})
}
$$

每一层参数的梯度是：

$$
\boxed{
\frac{\partial L}{\partial W^{(l)}}
=\delta^{(l)}(a^{(l-1)})^\top
}
$$

$$
\boxed{
\frac{\partial L}{\partial b^{(l)}}=\delta^{(l)}
}
$$

如果加入 L2 正则：

$$
J=L+\frac\lambda2\sum_l\|W^{(l)}\|_F^2,
$$

权重梯度额外增加 $$ \lambda W^{(l)} $$。

<h3 id="计算图与反向模式自动微分">计算图与反向模式自动微分</h3>

把网络看成有向无环图。若局部函数 $$ u=f(v) $$，并且已经知道上游梯度：

$$
\bar u=\frac{\partial L}{\partial u},
$$

则：

$$
\bar v
=\left(\frac{\partial u}{\partial v}\right)^\top\bar u.
$$

如果一个变量被多条路径使用，各路径梯度必须相加：

$$
\frac{\partial L}{\partial v}
=\sum_r
\frac{\partial L}{\partial u_r}
\frac{\partial u_r}{\partial v}.
$$

反向传播会保存前向过程中的激活值，以便计算局部导数。它用内存换取速度，避免重复展开相同的子表达式。<d-cite key="goodfellow2016deep,rumelhart1986backprop"></d-cite>

<h3 id="梯度消失与梯度爆炸">梯度消失与梯度爆炸</h3>

沿多层递推展开，梯度大致包含许多权重矩阵和激活函数导数的乘积：

$$
\delta^{(1)}
\sim
\left(\prod_lW^{(l)}\right)
\left(\prod_l\phi_l'(z^{(l)})\right)
\delta^{(L)}.
$$

如果这些因子的范数长期小于 1，梯度可能指数衰减；如果长期大于 1，则可能指数增长。这解释了 Xavier/He 初始化、ReLU/GELU、归一化、梯度裁剪和自适应优化器等实践方法的动机。

---

<h2 id="四-adam-优化算法">四、Adam 优化算法</h2>

<h3 id="从-sgd-到自适应更新">从 SGD 到自适应更新</h3>

普通随机梯度下降为：

$$
\theta_t=\theta_{t-1}-\alpha g_t,
\qquad
g_t=\nabla_\theta J_t(\theta_{t-1}).
$$

小批量梯度是全数据梯度的带噪估计。Adam 维护两个指数移动平均：一个平滑方向，一个估计梯度尺度。

<h3 id="adam-的完整公式">Adam 的完整公式</h3>

初始化：

$$
 m_0=0,
\qquad v_0=0.
$$

第 $$ t $$ 步：

$$
 g_t=\nabla_\theta J_t(\theta_{t-1}),
$$

$$
 m_t=\beta_1m_{t-1}+(1-\beta_1)g_t,
$$

$$
 v_t=\beta_2v_{t-1}+(1-\beta_2)(g_t\odot g_t).
$$

偏置修正：

$$
 \hat m_t=\frac{m_t}{1-\beta_1^t},
 \qquad
 \hat v_t=\frac{v_t}{1-\beta_2^t}.
$$

最终更新：

$$
\boxed{
\theta_t=\theta_{t-1}-\alpha\frac{\hat m_t}{\sqrt{\hat v_t}+\varepsilon}
}
$$

所有向量运算都是逐元素进行的。$$ m_t $$ 是一阶矩估计，$$ v_t $$ 是二阶原始矩估计，不是中心化方差。<d-cite key="kingma2015adam"></d-cite>

<h3 id="偏置修正的推导">偏置修正的推导</h3>

展开一阶矩：

$$
 m_t=(1-\beta_1)\sum_{i=1}^{t}\beta_1^{t-i}g_i.
$$

若梯度均值稳定且 $$ \mathbb E[g_i]=\mu $$，则：

$$
\mathbb E[m_t]
=(1-\beta_1)\mu\sum_{k=0}^{t-1}\beta_1^k
=(1-\beta_1^t)\mu.
$$

因此零初始化会把早期估计压向 0，除以 $$ 1-\beta_1^t $$ 才得到偏置修正后的估计：

$$
\hat m_t=\frac{m_t}{1-\beta_1^t}.
$$

同理，若 $$ \mathbb E[g_i^2]=\nu $$，则：

$$
\mathbb E[v_t]=(1-\beta_2^t)\nu,
\qquad
\hat v_t=\frac{v_t}{1-\beta_2^t}.
$$

<h3 id="adam-的直观解释">Adam 的直观解释</h3>

一阶矩：

$$
 m_t=\beta_1m_{t-1}+(1-\beta_1)g_t
$$

保留历史方向。如果多个 batch 的梯度方向一致，动量会累积；如果方向来回摆动，平均会减弱震荡。

二阶矩：

$$
 v_t=\beta_2v_{t-1}+(1-\beta_2)g_t^2
$$

估计每个坐标的梯度尺度。梯度长期较大的参数，分母较大，步幅会被压缩；梯度较小的参数获得相对更大的有效学习率。

如果梯度整体缩放为 $$ cg_t $$，则 $$ m_t $$ 缩放为 $$ cm_t $$，$$ v_t $$ 缩放为 $$ c^2v_t $$。忽略 $$ \varepsilon $$ 时：

$$
\frac{cm_t}{\sqrt{c^2v_t}}=\frac{m_t}{\sqrt{v_t}}.
$$

这解释了 Adam 对整体梯度尺度的相对不敏感，但基础学习率 $$ \alpha $$ 仍然决定真实的更新尺度。

<h3 id="一个标量数值例子">一个标量数值例子</h3>

取：

$$
\alpha=0.001,\quad \beta_1=0.9,\quad \beta_2=0.999,\quad \varepsilon\approx0,
$$

并令 $$ g_1=2 $$、$$ g_2=1 $$。

| 步数 | $$ m_t $$ | $$ v_t $$ | $$ \hat m_t $$ | $$ \hat v_t $$ | 参数变化 |
|---:|---:|---:|---:|---:|---:|
| 1 | 0.2 | 0.004 | 2 | 4 | $$ -0.001 $$ |
| 2 | 0.28 | 0.004996 | 1.4737 | 2.4992 | $$ -0.000932 $$ |

第一步：

$$
\Delta\theta_1=-0.001\frac{2}{\sqrt4}=-0.001.
$$

第二步中，历史梯度通过 $$ m_2 $$ 保留，$$ v_2 $$ 则根据梯度平方调整尺度。

<h3 id="边界与实践注意事项">边界与实践注意事项</h3>

Adam 是一阶随机优化器，不需要 Hessian 矩阵，适合大规模参数空间。但它并不改变神经网络目标函数的非凸性质，也不保证全局最优。

实践中需要注意：

- 学习率 $$ \alpha $$ 仍是重要超参数；
- $$ \beta_1 $$ 越接近 1，方向记忆越长；
- $$ \beta_2 $$ 越接近 1，尺度平均越慢；
- $$ \varepsilon $$ 用于数值稳定；
- 极端梯度时可以使用梯度裁剪；
- 如果使用权重衰减，应区分普通 L2 正则与解耦权重衰减。

原始 Adam 论文给出的常用设置为 $$ \alpha=10^{-3} $$、$$ \beta_1=0.9 $$、$$ \beta_2=0.999 $$、$$ \varepsilon=10^{-8} $$，但它们不是所有任务的固定定律。<d-cite key="kingma2015adam"></d-cite>

---

<h2 id="五-一次完整训练迭代">五、一次完整训练迭代</h2>

考虑一个二分类任务，但用两个 logits 表示两个类别：

$$
 x=\begin{pmatrix}1\\2\end{pmatrix},
 \qquad
 y=\begin{pmatrix}1\\0\end{pmatrix}.
$$

取一个含两个隐藏单元的 ReLU 网络：

$$
 W^{(1)}=\begin{pmatrix}1&0.5\\-1&1\end{pmatrix},
 \qquad
 b^{(1)}=\begin{pmatrix}0\\0\end{pmatrix},
$$

$$
 W^{(2)}=\begin{pmatrix}1&-1\\-0.5&0.5\end{pmatrix},
 \qquad
 b^{(2)}=\begin{pmatrix}0\\0\end{pmatrix}.
$$

### 前向传播

隐藏层：

$$
 z^{(1)}=W^{(1)}x=\begin{pmatrix}2\\1\end{pmatrix},
 \qquad
 h=\operatorname{ReLU}(z^{(1)})=\begin{pmatrix}2\\1\end{pmatrix}.
$$

输出 logits：

$$
 z^{(2)}=W^{(2)}h=\begin{pmatrix}1\\-0.5\end{pmatrix}.
$$

softmax 概率：

$$
 p=\begin{pmatrix}0.8176\\0.1824\end{pmatrix}.
$$

交叉熵：

$$
 L=-\log(0.8176)\approx0.2014.
$$

### 反向传播

输出误差：

$$
 \delta^{(2)}=p-y
 =\begin{pmatrix}-0.1824\\0.1824\end{pmatrix}.
$$

输出层权重梯度：

$$
 \frac{\partial L}{\partial W^{(2)}}
 =\delta^{(2)}h^\top
 \approx
 \begin{pmatrix}
 -0.3649&-0.1824\\
 0.3649&0.1824
 \end{pmatrix}.
$$

隐藏层误差：

$$
 \delta^{(1)}
 =\left(W^{(2)}\right)^\top\delta^{(2)}
 \odot \operatorname{ReLU}'(z^{(1)})
 \approx
 \begin{pmatrix}-0.2736\\0.2736\end{pmatrix}.
$$

隐藏层权重梯度：

$$
 \frac{\partial L}{\partial W^{(1)}}
 =\delta^{(1)}x^\top
 \approx
 \begin{pmatrix}
 -0.2736&-0.5473\\
 0.2736&0.5473
 \end{pmatrix}.
$$

### Adam 更新一个参数

观察输出层第一个权重：

$$
W^{(2)}_{11}=1,
\qquad
g=-0.3649.
$$

在 Adam 第一步，偏置修正后近似有 $$ \hat m_1=g $$、$$ \hat v_1=g^2 $$，所以：

$$
W^{(2)}_{11,\mathrm{new}}
=1-0.001\frac{-0.3649}{0.3649+\varepsilon}
\approx1.001.
$$

这个参数增大，会倾向于提高正确类别的 logit。整个训练迭代因此形成闭环：MLP 产生预测，交叉熵产生误差，反向传播找出每个参数的责任，Adam 决定每个参数如何移动。

---

<h2 id="六-常见误区与检查清单">六、常见误区与检查清单</h2>

### 误区 1：把四者当成同一种算法

MLP 是模型结构，交叉熵是损失函数，反向传播是求梯度，Adam 是优化器。它们可以组合，但职责不同。

### 误区 2：交叉熵前必须手动 softmax

很多框架的交叉熵函数要求输入 logits，并在内部稳定地计算 log-softmax。如果先手动 softmax，再把概率传入 logits 接口，可能造成重复归一化和数值不稳定。

### 误区 3：任何输出层都能使用 $$ p-y $$

$$ p-y $$ 是 softmax 与交叉熵组合后的简化梯度。换成其他激活或其他损失函数，必须重新应用链式法则。

### 误区 4：反向传播会自动更新参数

反向传播只得到梯度。参数更新由 SGD、Momentum、Adam 等优化器完成。

### 误区 5：Adam 一定比 SGD 找到更好的解

Adam 往往更容易在早期训练中取得进展，但最终效果取决于模型、数据、学习率、正则化和训练策略。它不是全局最优保证。

### 误区 6：Adam 的 $$ v_t $$ 是梯度方差

严格地说，$$ v_t $$ 估计的是 $$ \mathbb E[g^2] $$，即未中心化的二阶矩，不是 $$ \mathbb E[(g-\mathbb E[g])^2] $$。

### 误区 7：通用逼近定理意味着网络容易训练

通用逼近定理是表达能力结论，不是优化收敛定理，也不是泛化定理。

### 一次训练迭代的检查顺序

1. logits 形状是否为 $$ (\text{batch},\text{classes}) $$？
2. 标签编码是否与损失接口一致？
3. softmax 概率是否每行求和为 1？
4. 正确类别概率提高时，交叉熵是否下降？
5. 输出层梯度是否等于 $$ p-y $$？
6. 隐藏层是否使用了正确的激活导数？
7. 参数梯度形状是否与参数相同？
8. Adam 的 $$ m $$、$$ v $$ 是否按元素更新？
9. 是否做了偏置修正？
10. 学习率是否过大或过小？

---

<h2 id="附录-符号表与资料">附录：符号表与资料</h2>

### 符号表

| 符号 | 含义 |
|:---|:---|
| $$ x $$ | 输入向量 |
| $$ y $$ | 真实标签，通常是 one-hot 向量 |
| $$ W^{(l)} $$ | 第 $$ l $$ 层权重矩阵 |
| $$ b^{(l)} $$ | 第 $$ l $$ 层偏置向量 |
| $$ z^{(l)} $$ | 第 $$ l $$ 层预激活值 |
| $$ a^{(l)} $$ | 第 $$ l $$ 层激活值 |
| $$ p $$ | softmax 输出的概率分布 |
| $$ L $$ | 单样本损失 |
| $$ g_t $$ | 第 $$ t $$ 步梯度 |
| $$ m_t $$ | Adam 的一阶矩估计 |
| $$ v_t $$ | Adam 的二阶原始矩估计 |
| $$ \alpha $$ | Adam 的基础学习率 |
| $$ \beta_1,\beta_2 $$ | 两个指数衰减率 |
| $$ \varepsilon $$ | 数值稳定项 |

### 推荐资料

- Rumelhart、Hinton 和 Williams 的反向传播原始论文；<d-cite key="rumelhart1986backprop"></d-cite>
- Goodfellow、Bengio 和 Courville 的《Deep Learning》；<d-cite key="goodfellow2016deep"></d-cite>
- Kingma 和 Ba 的 Adam 原始论文；<d-cite key="kingma2015adam"></d-cite>
- Dive into Deep Learning 的多层感知机章节；<d-cite key="d2lmlp"></d-cite>
- Stanford CS231n 的 Softmax 分类讲义。<d-cite key="cs231nsoftmax"></d-cite>

<d-footnote>本文中的数值例子使用自然对数，所有向量和矩阵公式均采用列向量约定；实现时也可以使用样本按行排列的批量矩阵约定。</d-footnote>
