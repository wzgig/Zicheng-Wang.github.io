---
layout: post
title: 优化问题的类型
date: 2026-12-08 08:00:00 +0800
lang: zh-CN
description: 用电力系统算例说明 LP、IP、MILP、NLP 和 MINLP，并以电网扩展为例介绍 Benders 分解。
tags:
- optimization
- power-system-scheduling
related_posts: false
categories:
- optimization-methods
---

<link rel="stylesheet" href="{{ '/assets/css/notes-reading.css' | relative_url }}">

<div class="notes-reading" markdown="1">

数学优化的本质，是在满足约束条件前提下选择决策变量，使目标函数取得极值 。

<nav class="notes-toc" aria-label="文章目录"><h2>目录</h2><ul><li><a href="#section-1">1. 线性规划 LP</a></li><li><a href="#section-2">2. 整数规划 IP</a></li><li><a href="#section-3">3. 混合整数线性规划 MILP</a></li><li><a href="#section-4">4. 非线性规划 NLP</a></li><li><a href="#section-5">5. 混合整数非线性规划 MINLP</a></li><li><a href="#section-6">顺带把 Benders 在这个 MILP 例子上拆开看一遍</a></li></ul></nav>

## 1. 线性规划 LP
{: #section-1}

例子：直流潮流下两节点经济调度 节点 1 有发电机，最大出力 100 MW，边际成本 20 元/MW；节点 2 负荷 60 MW；线路传输上限 80 MW。忽略网损，求最小发电成本。

- **决策变量**（连续） $$ P_g $$：发电机有功出力（MW）
- **目标函数（最小化）** $$\min \quad 20 P_g$$
- **约束** $$ \begin{cases} P_g = 60 \quad &\text{功率平衡} \ 0 \le P_g \le 100 \quad &\text{机组出力上下限} \end{cases} $$
- 类别：LP。目标、约束都是变量一次项。
- 对应前面说的：Benders 的运行子问题经常就是这类 LP，可以直接拿对偶乘子构造割。

---

## 2. 整数规划 IP
{: #section-2}

例子：选择两台备用机组，只能整机投或者不投；每台投运成本分别是 100、150；要求至少投一台。只做投运选择，不考虑出力连续调节。

- **决策变量**（整数，这里是 0‑1） $$ x_1 \in {0,1} $$：机组 1 是否投运 $$ x_2 \in {0,1} $$：机组 2 是否投运
- **目标函数（最小化）** $$\min \quad 100 x_1 + 150 x_2$$
- **约束** $$ \begin{cases} x_1 + x_2 \ge 1 \ x_1,x_2 \in {0,1} \end{cases} $$
- 类别：IP。全部变量都是整数，没有连续变量。

> 现实里纯 IP 在电力规划不多，大多是下面的 MILP。

---

## 3. 混合整数线性规划 MILP
{: #section-3}

例子：简单电网扩展规划 候选线路 A：投资 500，建好后最多输送 40 MW；发电机出力连续可调，成本 20 元/MW；负荷 30 MW。可以选建或者不建这条线路。

- **决策变量** $$ x \in {0,1} $$：是否新建线路（整数/二元） $$ P_g $$：发电机出力（连续）
- **目标函数（最小化：投资 + 运行成本）** $$\min \quad 500 x + 20 P_g$$
- **约束** $$ \begin{cases} P_g = 30 \ P_g \le 40 x \quad &\text{线路没建，潮流必须为 0} \ 0 \le P_g \le 40 \end{cases} $$
- 类别：MILP。既有二元整数变量，又有连续变量；目标和约束全部线性。
- 对应前面：电网扩展规划主流模型就是 MILP。规模大的时候，就会用 Benders 拆开：$$ x $$ 放主问题，固定 $$ x $$ 之后 $$ P_g $$ 的调度放 LP 子问题。

---

## 4. 非线性规划 NLP
{: #section-4}

$$
\begin{aligned}
P_i &= V_i \sum_{j} V_j \left( G_{ij} \cos\theta_{ij} + B_{ij} \sin\theta_{ij} \right), \\
Q_i &= V_i \sum_{j} V_j \left( G_{ij} \sin\theta_{ij} - B_{ij} \cos\theta_{ij} \right).
\end{aligned}
$$
电力系统潮流计算里节点有功、无功功率方程。
例子：交流潮流简化 节点注入功率公式：$$ P = U^2 G - U U' (G\cos\theta + B\sin\theta) $$，里面有电压相乘、角度正弦余弦，是非线性关系。

一个极简版本： 给定两个节点电压幅值固定，调整相角差 $$ \theta $$，满足有功平衡，最小化网损。

- **决策变量**（连续） $$ \theta $$：节点相角差
- **目标函数** $$\min \quad \sin^2\theta$$
- **约束** $$\sin\theta = 0.5$$
- 类别：NLP。变量是连续，但目标或约束包含非线性函数。
- 对应前面：交流潮流调度属于这类；经典 Benders 不好处理，要用广义 Benders GBD。

---

## 5. 混合整数非线性规划 MINLP
{: #section-5}

例子：是否建一条交流线路 + 交流潮流运行

- **决策变量** $$ x\in{0,1} $$：是否建设交流线路（二元整数） $$ \theta $$：相角差（连续）
- **目标函数** $$\min \quad 500 x + \sin^2\theta$$
- **约束** $$ \begin{cases} \sin\theta = 0.5 x \ -\pi \le \theta \le \pi \end{cases} $$
- 类别：MINLP。整数变量 + 非线性约束/目标。
- 对应前面：最难一类。直接求解很容易爆炸，所以才会发展分解算法（GBD、拉格朗日松弛等）。

---

## 顺带把 Benders 在这个 MILP 例子上拆开看一遍
{: #section-6}

原 MILP：$$ \min 500 x + 20 P_g $$，约束如上。

- **主问题（固定投资变量 $$ x $$ 为整数）** 变量：$$ x,\eta $$（$$ \eta $$ 是运行成本下界估计） $$\min \quad 500 x + \eta$$ 一开始只有变量定义域，割是迭代加进来的。
- **子问题（给定 $$ x=\hat{x} $$，求解调度 LP）** $$ \begin{aligned} \min &\quad 20 P_g \ \text{s.t.} &\quad P_g = 30,; P_g \le 40\hat{x},; 0\le P_g\le 40 \end{aligned} $$ 如果 $$ \hat{x}=1 $$：子问题可行，算出运行成本，生成最优性割加到主问题； 如果 $$ \hat{x}=0 $$：约束冲突，子问题不可行，生成可行性割，禁止主问题选这个方案。

---

如果你需要，下一步可以：

- 把这个 Benders 例子写出对偶、推一条割，或者
- 给一个拉格朗日松弛对应的小例子对比。

</div>
