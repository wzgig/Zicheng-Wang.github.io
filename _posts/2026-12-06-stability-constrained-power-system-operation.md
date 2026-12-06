---
layout: post
title: 稳定性约束在电力系统优化调度中的应用
date: 2026-12-06 21:18:06 +0800
lang: zh-CN
description: 如何把频率、暂态功角、小扰动和电压稳定性要求转化为电力系统优化调度约束。
tags: [power-system-scheduling, power-system-stability, optimization]
related_posts: false
---

<link rel="stylesheet" href="{{ '/assets/css/stability-dispatch.css' | relative_url }}">

这个方向可以称为 **Stability-Constrained Power System Operation**，即稳定性约束下的电力系统运行优化。

它的核心科学问题是：如何将毫秒级、秒级的复杂动态稳定性问题，转化为分钟级、小时级优化调度中可计算、可求解的数学约束。

这是一个横跨电力系统动态分析、电力系统运行与控制、数学优化以及新能源并网技术的研究方向。在高比例新能源、高比例电力电子设备接入的背景下，它具有很重要的理论研究价值和工程应用价值。

这个方向最核心的思想，可以概括为：

> **传统电力系统调度解决的是如何经济、安全地分配电力；稳定性约束下的电力系统调度进一步解决的是，如何使系统在最优运行状态下，仍然能够承受未来可能发生的扰动。**

这里特别需要区分两个问题：

- 稳定性分析（Stability Assessment）：给定一个运行方式，判断系统发生扰动后是否稳定。
- 稳定性约束优化（Stability-Constrained Optimization）：将稳定性要求作为约束，反过来决定系统应该采用什么运行方式。

下面从调度的基本原理、数学模型、不同稳定性约束的构建方法、优化求解技术、工程应用和未来研究方向几个层面详细展开。

**目录**

- [一、为什么要在电力系统调度中考虑稳定性？](#section-1)
- [二、稳定性与调度之间究竟是什么关系？](#section-2)
- [三、哪些稳定性可以纳入电力系统调度？](#section-3)
- [四、频率稳定性在优化调度中的应用](#section-4)
- [五、暂态功角稳定性在优化调度中的应用](#section-5)
- [六、小扰动稳定性在优化调度中的应用](#section-6)
- [七、电压稳定性在优化调度中的应用](#section-7)
- [八、高比例新能源下的新型稳定性约束](#section-8)
- [九、如何将复杂的稳定性约束转化为可求解的优化问题？](#section-9)
- [十、稳定性在实际电网调度中是如何应用的？](#section-10)
- [十一、如何建立一个完整的稳定性约束优化调度模型？](#section-11)
- [参考文献](#references)

## 一、为什么要在电力系统调度中考虑稳定性？
{: #section-1}

### 1.1 传统的电力系统优化调度

传统电力系统优化调度主要包括以下几类问题。

<div class="dispatch-table-scroll" markdown="1">

| 调度问题 | 英文缩写 | 主要决策内容 |
| --- | --- | --- |
| 机组组合 | UC | 哪些发电机开机、哪些停机 |
| 经济调度 | ED | 每台发电机发多少电 |
| 最优潮流 | OPF | 如何优化发电出力、电压和网络潮流 |
| 安全约束机组组合 | SCUC | 考虑预设故障等安全要求的机组组合 |
| 安全约束经济调度 | SCED | 考虑安全要求的经济出力分配 |
| 安全约束最优潮流 | SCOPF | 考虑预设故障等安全要求的最优潮流 |

</div>

以一个基本的机组组合问题为例，其目标函数为：

$$
\min \sum_{t=1}^{T}\sum_{i=1}^{N_G}
\left[
C_i(P_{i,t})+C_i^{SU}y_{i,t}
+C_i^{SD}z_{i,t}
\right]
$$

其中：

- $$ P_{i,t} $$：第 $$ i $$ 台发电机在时段 $$ t $$ 的出力；
- $$ y_{i,t},z_{i,t} $$：机组启动、停机变量；
- $$ C_i(P_{i,t}) $$：发电运行成本；
- $$ C_i^{SU},C_i^{SD} $$：启动、停机成本。

传统的约束主要有功率平衡约束、机组出力上下限约束、爬坡约束、最小开停机时间约束、线路潮流约束和备用容量约束等。

例如：

$$
\sum_i P_{i,t}+P_{w,t}+P_{s,t}=P_{L,t}
$$

$$
u_{i,t}P_i^{\min}\leq P_{i,t}
\leq u_{i,t}P_i^{\max}
$$

$$
-F_l^{\max}\leq F_{l,t}\leq F_l^{\max}
$$

这些约束能够保证在相应模型和假设下，调度方案满足功率平衡、设备容量和网络运行要求。

但是，它们不能自动保证系统受到大扰动或者小扰动之后的动态稳定性。

### 1.2 一个直观的例子

假设某电力系统的总负荷为 1000 MW，系统中有风电、光伏和常规同步发电机。

为了说明问题，假设存在以下两种调度方案：

**两种满足功率平衡的调度方案**

<div class="dispatch-table-scroll" role="region" aria-label="两种调度方案比较" tabindex="0" markdown="1">

| 调度方案 | 总出力 | 新能源 | 同步发电机 |
| --- | ---: | ---: | ---: |
| **方案 A：经济性优先** | 1000 MW | 800 MW（80%） | 200 MW（20%） |
| **方案 B：兼顾稳定性** | 1000 MW | 600 MW（60%） | 400 MW（40%） |
{: .dispatch-wide-table }

</div>

*假设新能源边际成本更低，且主要采用不提供有效惯量支撑的跟网型控制。*

从传统经济调度角度看，方案 A 可能更加经济。

但是，在同步机开机容量不足、快速频率响应资源有限的情况下，方案 A 可能面临系统惯量不足、频率下降过快、短路容量不足、电压支撑不足等问题。

一旦发生大容量机组跳闸，系统可能无法维持频率稳定。

方案 B 虽然可能增加运行成本，但通过保留更多同步机在线容量，或者通过其他设备提供等效稳定性支撑，有可能提升系统抵御故障的能力。

需要强调的是，同步机出力增加不一定意味着惯量增加；只有开机容量、设备参数以及实际控制特性发生相应变化，才会带来所需的稳定性改善。高比例新能源系统也完全可以通过构网型储能、同步调相机和快速频率响应等技术获得稳定性支撑。

因此，我们希望优化模型不仅考虑：

$$
\min C_{\mathrm{operation}}
$$

还要满足：

$$
\text{Stability Margin}\geq
\text{Required Margin}
$$

这就是稳定性约束优化调度的基本出发点。

## 二、稳定性与调度之间究竟是什么关系？
{: #section-2}

### 2.1 不同时间尺度之间的耦合

这是理解整个研究方向最重要的地方。

电力系统优化调度和稳定性分析，通常处于完全不同的时间尺度。

<figure class="dispatch-figure" markdown="1">

![电力系统运行与动态稳定性的时间尺度]({{ '/assets/img/blog/stability-constrained-power-system-operation/stability-dispatch-chat-01.svg' | relative_url }}){: .rounded .bg-white .dispatch-chart }

<figcaption markdown="1">

**图 1　电力系统运行与动态稳定性的时间尺度**

*示意图：各类动态过程的时间范围存在重叠，具体尺度取决于设备、控制器和系统特性。*

</figcaption>

</figure>

调度在小时级、分钟级时间尺度上决定：

- 哪些机组投入运行；
- 发电机输出多少有功、无功；
- 风电和光伏消纳多少；
- 储能充放电多少；
- 系统提供多少惯量和调频备用；
- 输电断面允许传输多少功率。

而稳定性分析需要判断，在这样的运行状态下，如果发生故障，系统在接下来几毫秒、几秒或者几十秒内会如何演化。

这里存在一个关键的物理因果关系：

<figure class="dispatch-figure" markdown="1">

![调度决策与稳定边界的反馈流程]({{ '/assets/img/blog/stability-constrained-power-system-operation/dispatch-stability-feedback.svg' | relative_url }}?v=2){: .rounded .bg-white .dispatch-flowchart }

</figure>

因此，调度虽然不是直接进行毫秒级控制，却可以通过改变故障发生前的运行条件，影响故障发生后的动态行为。

这属于电力系统的**预防性控制（Preventive Control）**。

### 2.2 统一的数学框架

定义调度决策变量为：

$$
\mathbf{x}_t=
[u_t,P_t,Q_t,R_t,P_t^{ESS},\ldots]
$$

其中包括机组状态、有功出力、无功出力、备用容量、储能运行状态等。

对于某个故障场景 $$ c $$，电力系统动态过程通常可以使用微分代数方程（DAE）描述：

$$
\begin{cases}
\dot{\mathbf z}(\tau)=
f_c(\mathbf z,\mathbf v;\mathbf x_t)\\
0=g_c(\mathbf z,\mathbf v;\mathbf x_t)
\end{cases}
$$

其中：

<div class="dispatch-table-scroll" markdown="1">

| 符号 | 物理含义 |
| --- | --- |
| $$ t $$ | 调度时段，例如每 15 分钟 |
| $$ \tau $$ | 故障后的动态仿真时间 |
| $$ \mathbf{x}_t $$ | 调度决策变量 |
| $$ \mathbf z $$ | 动态状态变量，如转子角度、转速、控制器状态 |
| $$ \mathbf v $$ | 代数变量，如节点电压、网络电流 |
| $$ c $$ | 故障或扰动场景 |

</div>

给定调度决策 $$ \mathbf{x}_t $$，就能够确定故障前运行点，进而计算故障后的动态轨迹。

由这些动态轨迹，可以提取一个稳定性裕度：

$$
M_c(\mathbf{x}_t)
$$

例如频率最低点与允许最低频率之间的距离，或者临界故障切除时间与实际保护切除时间之间的差值。

于是，稳定性约束优化调度可以统一表示为：

$$
\begin{aligned}
\min_{\mathbf x}\quad&
C_{\mathrm{operation}}(\mathbf x)\\
\text{s.t.}\quad&
g_{\mathrm{static}}(\mathbf x)=0\\
&h_{\mathrm{static}}(\mathbf x)\leq 0\\
&M_{k,c}(\mathbf x_t)\geq M_k^{\min}\\
&\forall t,\ c\in\mathcal C,\ k\in\mathcal K
\end{aligned}
$$

其中 $$ \mathcal C $$ 是所考虑的故障集合，$$ \mathcal K $$ 是所考虑的稳定性类型。

**整个研究领域的核心难点，就在于如何构建和计算 $$ M_{k,c}(\mathbf{x}_t) $$。**

因为它通常不是一个简单的代数函数，而是由一组复杂的微分代数方程、控制器特性、故障过程和网络拓扑共同决定的隐式函数。

### 2.3 稳定性约束改变了优化问题的可行域

<figure class="dispatch-figure" markdown="1">

![静态可行域与稳定可行域]({{ '/assets/img/blog/stability-constrained-power-system-operation/stability-dispatch-chat-02.svg' | relative_url }}){: .rounded .bg-white .dispatch-chart }

<figcaption markdown="1">

**图 2　静态可行域与稳定可行域**

*传统静态可行域 · 稳定可行域 · 示意图：实际系统的稳定边界可能是高维、非凸、不连续的。*

</figcaption>

</figure>

传统优化问题找到的最优点，可能处于静态可行域内，却处于动态稳定域之外。

增加稳定性约束后，优化可行域被进一步压缩，最优运行点需要重新选择。

这也意味着：

**稳定性具有经济价值。稳定性要求越严格，系统往往越需要支付额外的运行成本；更好的稳定性支撑技术和更准确的稳定边界模型，则可能降低这些额外成本。**

## 三、哪些稳定性可以纳入电力系统调度？
{: #section-3}

IEEE 在 2021 年发表的新版电力系统稳定性分类，在传统功角稳定、频率稳定和电压稳定的基础上，进一步纳入了变流器驱动稳定性和谐振稳定性，以反映电力电子化电网的新动态特性。[^ref-02]

从优化调度的角度，可以作如下划分。

<div class="dispatch-table-scroll" role="region" aria-label="稳定性类型与对应调度决策" tabindex="0" markdown="1">

| 稳定性类型 | 主要稳定性指标 | 对应调度决策 | 常见优化问题 |
| --- | --- | --- | --- |
| 频率稳定 | 惯量、RoCoF、频率最低点 | 开机容量、调频备用、储能 | FCUC、FCED |
| 暂态功角稳定 | 最大功角偏差、临界切除时间 | 发电出力、开机状态、断面潮流 | TSCOPF、TSCUC |
| 小扰动稳定 | 特征值、阻尼比 | 发电出力、联络线潮流、控制参数 | SSSCOPF |
| 静态电压稳定 | 电压稳定裕度、负荷裕度 | 无功分配、区域输电功率 | VSCOPF |
| 动态电压稳定 | 电压跌落、恢复时间 | 动态无功备用、设备运行状态 | 动态电压约束调度 |
| 变流器驱动稳定 | 特征值、阻抗稳定裕度、系统强度代理指标 | 新能源出力、构网型设备配置、同步机状态 | CDSC-UC、相关 OPF |
| 谐振稳定 | 谐振模态、阻尼及阻抗特性 | 拓扑、设备组合、控制模式 | 谐振约束运行优化 |
{: .dispatch-wide-table }

</div>

下面分别讨论它们是如何进入调度模型的。

## 四、频率稳定性在优化调度中的应用
{: #section-4}

**Frequency Stability-Constrained Unit Commitment / Economic Dispatch**

频率稳定约束是非常适合研究跨时间尺度优化调度的一类约束，因为其主要动态过程在合理简化后，可以解析推导出具有明确物理含义的代数约束。

### 4.1 系统惯量约束

传统同步发电机的转子储存有动能。当系统发生发电机跳闸，出现有功功率缺额时，同步机能够通过释放转子动能减缓频率下降。

定义同步惯量能量为：

$$
E_t=\sum_{i\in\mathcal G}H_iS_i u_{i,t}
$$

其中：

- $$ H_i $$：发电机惯量时间常数，单位为 s；
- $$ S_i $$：机组额定容量；
- $$ u_{i,t} $$：机组开停机状态；
- $$ E_t $$：同步机在线惯量能量，按一致的容量基准以 MW·s 表示。

考虑发电机跳闸场景 $$ c $$ 时，应该从系统惯量中扣除因跳闸而失去的惯量，使用故障后的剩余惯量 $$ E_{t,c} $$。

在简化的系统惯量中心频率模型中，摆动方程可写为：

$$
\frac{2E_{t,c}}{f_0}
\frac{d\Delta f}{d\tau}
=
-\Delta P_c+R(\tau)-D\Delta f
$$

其中：

$$ \Delta P_c $$ 为故障导致的功率缺额，$$ R(\tau) $$ 为频率响应功率，$$ D $$ 为负荷频率阻尼系数，$$ f_0 $$ 为额定频率。

在故障刚发生、调频响应尚未明显动作时，有：

$$
|\mathrm{RoCoF}(0^+)|
=
\frac{f_0\Delta P_c}{2E_{t,c}}
$$

RoCoF 即 Rate of Change of Frequency，频率变化率。

如果要求：

$$
|\mathrm{RoCoF}(0^+)|
\leq r^{\max}
$$

则可以得到：

$$
\boxed{
E_{t,c}\geq
\frac{f_0\Delta P_c}{2r^{\max}}
}
$$

这就是一个从动态摆动方程推导得到的调度约束。

假设故障功率缺额为固定值，则该约束对于同步机的开停机变量 $$ u_{i,t} $$ 是线性的，可以直接放进混合整数线性规划（MILP）机组组合模型。

如果最大故障功率缺额取决于发电机出力，也可以针对各个可信跳闸场景构建相应约束。

### 4.2 频率最低点约束

仅满足惯量约束是不够的。

惯量主要决定初始频率下降速度，而系统频率最终会下降到什么程度，还取决于一次调频及快速频率响应的容量和速度。

<figure class="dispatch-figure" markdown="1">

![故障后的典型频率响应曲线]({{ '/assets/img/blog/stability-constrained-power-system-operation/stability-dispatch-chat-04.svg' | relative_url }}){: .rounded .bg-white .dispatch-chart }

<figcaption markdown="1">

**图 3　故障后的典型频率响应曲线**

*满足频率安全要求 · 频率跌落过大 · 定性示意曲线，并非真实电网仿真结果。*

</figcaption>

</figure>

频率最低点约束通常表示为：

$$
f_{\mathrm{nadir}}\geq f_{\min}
$$

问题是，如何将这个动态指标写成调度变量的函数？

考虑一个简化模型，假设忽略负荷阻尼，调频响应无延迟，并且在 $$ T_R $$ 秒内从零线性增加到容量 $$ R $$。

$$
R(\tau)=
\begin{cases}
\dfrac{R}{T_R}\tau,&0\leq\tau\leq T_R\\
R,&\tau>T_R
\end{cases}
$$

在响应上升阶段，频率偏差为：

$$
\Delta f(\tau)=
\frac{f_0}{2E}
\left(
-\Delta P\tau+
\frac{R}{2T_R}\tau^2
\right)
$$

频率达到最低点时：

$$
\frac{d\Delta f}{d\tau}=0
$$

于是，当 $$ R\geq\Delta P $$ 时，可求得：

$$
\tau_{\mathrm{nadir}}=
\frac{\Delta P T_R}{R}
$$

将其代入频率表达式，得到：

$$
|\Delta f_{\mathrm{nadir}}|
=
\frac{f_0(\Delta P)^2T_R}{4ER}
$$

如果要求最大频率跌落不超过 $$ \Delta f^{\max} $$，则得到：

$$
\boxed{
ER\geq
\frac{f_0(\Delta P)^2T_R}
{4\Delta f^{\max}}
}
$$

这就是一个典型的频率最低点约束。

这个公式非常有研究意义，因为它揭示了：

- 系统惯量越高，频率最低点通常越安全；
- 调频备用越多，频率跌落越小；
- 调频响应时间越短，所需要的惯量和备用越少；
- 最大故障功率缺额越大，对频率支撑能力的要求越高。

而且，虽然该约束包含惯量与调频容量的乘积，但在相应的非负性及简化假设下，可以将其表示为旋转二阶锥约束，从而与机组组合形成混合整数二阶锥规划（MISOCP）。

Badesa、Teng 和 Strbac 在 2020 年的 IEEE Transactions on Power Systems 论文中，将不同响应速度、不同启动延迟的频率服务统一建模，并构建了可通过 MISOCP 求解的频率安全约束。[^ref-03]

### 4.3 为什么快速储能调频有调度价值？

继续使用上述简化模型。假设：

$$
E=3000\ \mathrm{MW\cdot s},\quad
\Delta P=100\ \mathrm{MW}
$$

两个方案均具有 200 MW 的调频容量，但是响应速度不同。

<div class="dispatch-table-scroll" markdown="1">

| 指标 | 较慢调频 | 快速调频 |
| --- | ---: | ---: |
| 响应容量 | 200 MW | 200 MW |
| 完全响应时间 | 5 s | 1 s |
| 初始 RoCoF 幅值 | 0.833 Hz/s | 0.833 Hz/s |
| 达到频率最低点的时间 | 2.5 s | 0.5 s |
| 频率最大跌落 | 1.042 Hz | 0.208 Hz |
| 频率最低点 | 48.958 Hz | 49.792 Hz |

</div>

可以发现，虽然两种方案具有相同的惯量和调频容量，但频率安全效果差异很大。

因此，传统备用约束：

$$
\sum_i R_{i,t}\geq R_t^{\min}
$$

无法充分反映备用的动态价值。

在新的调度模型中，需要进一步区分惯量响应、快速频率响应（FFR）、一次调频（PFR）以及二次调频等资源。

### 4.4 准稳态频率约束

在一次调频充分投入、二次调频尚未恢复额定频率时，还需要限制准稳态频率偏差。

假设所调度的响应容量能够按模型持续释放，在简化的频率平衡条件下：

$$
\Delta P=R+D|\Delta f_{\mathrm{ss}}|
$$

可以构造：

$$
R+D\Delta f_{\mathrm{ss}}^{\max}
\geq\Delta P
$$

实际应用中，还需要考虑调速器下垂特性、死区、限幅及响应可持续时间。

因此，一个典型的频率安全调度模型，至少同时考虑：

<div class="dispatch-table-scroll" markdown="1">

| 频率安全约束 | 主要作用 |
| --- | --- |
| RoCoF 约束 | 防止频率下降速度过快 |
| Nadir 约束 | 防止频率跌落超过安全下限 |
| 准稳态频率约束 | 保证故障后的功率恢复能力 |

</div>

### 4.5 频率稳定约束如何改变新能源调度？

这是一个很值得深入研究的方向。

当风光新能源出力增加时，系统可能出现同步机开机容量下降的问题。但调度员不一定只能通过弃风弃光来解决。

新的决策变量可以包括：

$$
u_{i,t},\quad P_{i,t},\quad
R_{i,t}^{PFR},\quad R_{i,t}^{FFR},
\quad E_t^{\mathrm{syn}},\quad P_t^{ESS}
$$

从而同时优化发电成本、弃风弃光成本、备用成本、储能运行成本和惯量支撑成本。

例如，2019 年 Badesa 等人的研究已经将电能生产、同步惯量、合成惯量、不同速度的频率响应以及最大功率缺额纳入统一的随机机组组合模型。[^ref-04]

需要进一步考虑的是频率的空间分布。传统聚合模型假设系统频率近似一致，而低惯量电网中不同区域可能存在明显的频率差异。因此，全系统惯量满足约束，并不一定意味着每个区域都安全。

2021 年发表的 *Conditions for Regional Frequency Stability in Power System Scheduling* 系列论文，就是将区域频率动态与惯量、调频资源的空间分布纳入优化调度的代表性工作。[^ref-05]

## 五、暂态功角稳定性在优化调度中的应用
{: #section-5}

**Transient Stability-Constrained Optimal Power Flow（TSCOPF）**

与频率稳定约束相比，暂态功角稳定约束通常更加复杂，因为它与各台同步发电机之间的相对运动、网络拓扑、故障位置及故障切除时间密切相关。

### 5.1 发电机出力为什么会影响暂态稳定性？

考虑同步发电机的经典转子运动方程：

$$
\begin{cases}
\dot{\delta}_i=\omega_i-\omega_s\\
M_i\dot{\omega}_i=
P_{m,i}-P_{e,i}-D_i(\omega_i-\omega_s)
\end{cases}
$$

其中，$$ \delta_i $$ 为转子功角，$$ P_{m,i} $$ 为机械输入功率，$$ P_{e,i} $$ 为电磁输出功率。

当输电线路发生短路故障时，发电机的电磁输出功率可能突然下降，而机械输入功率在短时间内基本保持不变。

此时：

$$
P_{m,i}>P_{e,i}
$$

发电机转子加速，功角增大。如果故障切除后不能及时减速，就可能发生失步。

<figure class="dispatch-figure" markdown="1">

![稳定与失稳的转子功角响应]({{ '/assets/img/blog/stability-constrained-power-system-operation/stability-dispatch-chat-05.svg' | relative_url }}){: .rounded .bg-white .dispatch-chart }

<figcaption markdown="1">

**图 4　稳定与失稳的转子功角响应**

*示意：不同故障前运行点可能导致完全不同的故障后功角轨迹。*

</figcaption>

</figure>

调度中的发电机初始出力，直接影响故障发生前的功角和加速过程中积累的能量。

在经典单机无穷大系统中：

$$
P_e=\frac{EV}{X}\sin\delta
=P_{\max}\sin\delta
$$

因此，初始运行功角为：

$$
\delta_0=
\arcsin\left(\frac{P_m}{P_{\max}}\right)
$$

对于这个简化系统，发电机出力越高，初始功角越大，通常越接近暂态稳定边界。

这就建立了发电机出力与暂态稳定性之间的直接联系。

### 5.2 基于等面积定则构建调度约束

等面积定则（Equal Area Criterion，EAC）是理解暂态稳定约束的重要理论基础。

故障发生期间，转子积累的加速能量为：

$$
A_{\mathrm{acc}}=
\int_{\delta_0}^{\delta_{\mathrm{cl}}}
(P_m-P_{e,\mathrm{fault}})\,d\delta
$$

故障切除后，系统所能提供的最大减速面积为：

$$
A_{\mathrm{dec}}^{\max}=
\int_{\delta_{\mathrm{cl}}}^{\delta_u}
(P_{e,\mathrm{post}}-P_m)\,d\delta
$$

其中，$$ \delta_{\mathrm{cl}} $$ 是故障切除时的功角，$$ \delta_u $$ 是相应的故障后不稳定平衡点功角。

<figure class="dispatch-figure" markdown="1">

![等面积定则与暂态稳定裕度]({{ '/assets/img/blog/stability-constrained-power-system-operation/stability-dispatch-chat-06.svg' | relative_url }}){: .rounded .bg-white .dispatch-chart }

<figcaption markdown="1">

**图 5　等面积定则与暂态稳定裕度**

*故障前功角曲线 · 故障期间 · 故障切除后*

</figcaption>

</figure>

在经典等面积定则适用的条件下，可以构建暂态稳定裕度：

$$
M_{\mathrm{TS}}=
A_{\mathrm{dec}}^{\max}-A_{\mathrm{acc}}
$$

然后在优化调度中增加：

$$
\boxed{
M_{\mathrm{TS}}(\mathbf x_t,c)
\geq M_{\mathrm{TS}}^{\min}
}
$$

对于多机系统，可以进一步采用扩展等面积定则（EEAC）、单机等值方法（SIME）或者暂态能量函数（TEF）进行分析。

本质上，就是将发电机之间复杂的动态运动，转化为优化器能够使用的能量裕度约束。

### 5.3 基于临界切除时间构建约束

临界故障切除时间（Critical Clearing Time，CCT）是另一个常用指标。

例如，假设继电保护系统需要 150 ms 切除故障，而在某个调度运行方式下，系统能够承受的临界故障切除时间只有 120 ms。

那么该运行方式不满足要求。

可以建立：

$$
\boxed{
T_{\mathrm{CCT},c}(\mathbf x_t)
\geq T_{\mathrm{clear},c}+T_{\mathrm{margin}}
}
$$

假设改变发电机出力后，得到如下结果：

<div class="dispatch-table-scroll" role="region" aria-label="临界切除时间比较" tabindex="0" markdown="1">

| 调度方案 | G1 出力 | G2 出力 | 临界切除时间 | 是否满足150 ms要求 |
| --- | ---: | ---: | ---: | --- |
| A | 800 MW | 200 MW | 120 ms | 否 |
| B | 700 MW | 300 MW | 160 ms | 是 |
| C | 600 MW | 400 MW | 210 ms | 是 |
{: .dispatch-wide-table }

</div>

这里的数值是说明原理的假设数据，并非实际仿真结果。

如果 G1 发电成本低于 G2，传统经济调度可能选择 A，而暂态稳定约束调度可能选择 B，在经济性与暂态稳定性之间取得平衡。

### 5.4 直接将动态方程纳入优化模型

这是最直接的数学处理方法。

对于动态状态方程：

$$
\dot{\mathbf z}=f(\mathbf z,\mathbf v;\mathbf x)
$$

采用梯形积分法进行离散化：

$$
\mathbf z_{k+1}-\mathbf z_k
=
\frac{\Delta\tau}{2}
\left(f_k+f_{k+1}\right)
$$

将所有离散时刻的动态方程作为优化问题的等式约束，再增加相应的稳定性判据。

例如，对于同步机相对于惯量中心的功角偏差：

$$
|\delta_{i,k}-\delta_{\mathrm{COI},k}|
\leq\delta^{\max}
$$

由此可以构建一个包含静态潮流和动态轨迹的非线性优化问题。

2000 年，Gan、Thomas 和 Zimmerman 就在 IEEE Transactions on Power Systems 上发表了 *Stability-Constrained Optimal Power Flow*，提出将动态微分方程转换成离散代数方程，再与最优潮流模型联合求解的经典方法。[^ref-06]

但这种方法的主要困难是计算规模。

例如，假设有：

<div class="dispatch-table-scroll" markdown="1">

| 参数 | 数值 |
| --- | ---: |
| 调度时段 | 24 |
| 故障场景 | 50 |
| 单个场景仿真时长 | 10 s |
| 仿真步长 | 0.01 s |
| 动态状态变量数量 | 200 |

</div>

仅动态状态变量的数量就可能达到：

$$
24\times50\times1000\times200
$$

$$
=2.4\times10^8
$$

即约 2.4 亿个变量，还没有考虑潮流变量及机组组合的整数变量。

因此，暂态稳定约束调度的研究重点，往往不是能不能把动态方程写进去，而是**如何在不显著牺牲稳定性判断精度的情况下，大幅降低动态约束的计算复杂度。**

## 六、小扰动稳定性在优化调度中的应用
{: #section-6}

**Small-Signal Stability-Constrained Optimal Power Flow（SSSCOPF）**

小扰动稳定研究的是系统受到较小扰动后，能否恢复到原有平衡点，以及振荡能否有效衰减。

典型问题是电力系统低频振荡和新能源控制系统之间的振荡。

### 6.1 调度运行点与特征值的关系

对于非线性动态系统：

$$
\dot{\mathbf z}=f(\mathbf z,\mathbf v)
$$

在某个稳态运行点附近进行线性化，并在适当条件下消去代数变量，可得到：

$$
\Delta\dot{\mathbf z}
=A(\mathbf x_t)\Delta\mathbf z
$$

其中：

$$
A=f_z-f_vg_v^{-1}g_z
$$

状态矩阵 $$ A $$ 取决于系统的运行方式，包括发电机出力、节点电压、联络线潮流、开机状态及控制器参数等。

其特征值满足：

$$
\det(\lambda I-A)=0
$$

对于一个振荡模态：

$$
\lambda_i=\sigma_i+j\omega_i
$$

其阻尼比为：

$$
\zeta_i=
\frac{-\sigma_i}
{\sqrt{\sigma_i^2+\omega_i^2}}
$$

在移除参考角等结构性零模态后，系统的小扰动渐近稳定要求相关特征值位于复平面的左半部分。

但工程运行通常不仅要求系统不发散，还要求具有足够的衰减速度和振荡阻尼。

因此可以建立：

$$
\operatorname{Re}(\lambda_i(\mathbf x_t))
\leq-\alpha
$$

以及针对所关注振荡模态的约束：

$$
\boxed{
\zeta_i(\mathbf x_t)\geq\zeta^{\min}
}
$$

<figure class="dispatch-figure" markdown="1">

![基于特征值的稳定可行域]({{ '/assets/img/blog/stability-constrained-power-system-operation/stability-dispatch-chat-07.svg' | relative_url }}){: .rounded .bg-white .dispatch-chart }

<figcaption markdown="1">

**图 6　基于特征值的稳定可行域**

*部分特征值虽然位于左半平面，但由于阻尼不足或衰减过慢，仍可能不满足运行安全要求。*

</figcaption>

</figure>

### 6.2 如何将特征值约束写进调度？

一种经典方法是利用特征值灵敏度。

对于简单特征值，有：

$$
\frac{\partial\lambda_i}{\partial P_j}
=
\frac{
w_i^H
\frac{\partial A}{\partial P_j}
v_i
}{
w_i^Hv_i
}
$$

其中 $$ w_i,v_i $$ 分别为对应的左、右特征向量。

在当前运行点附近，可以近似得到：

$$
\zeta_i(\mathbf P)
\approx
\zeta_i(\mathbf P^0)
+
\sum_j
\frac{\partial\zeta_i}{\partial P_j}
(P_j-P_j^0)
$$

从而形成局部线性稳定约束：

$$
\zeta_i^0+
\sum_j S_{ij}^{\zeta}\Delta P_j
\geq\zeta^{\min}
$$

优化器便可以根据阻尼灵敏度，判断应该增加哪台机组出力、降低哪台机组出力。

2024 年 Huang 等人在 Journal of Modern Power Systems and Clean Energy 上发表的研究，就将特征值分布约束嵌入 OPF，实现考虑小扰动稳定性的发电出力再调度。[^ref-07]

### 6.3 实际调度中的应用

假设两个区域通过一条联络线相连。

区域 A 拥有低成本新能源，区域 B 为负荷中心。当 A 向 B 输送的功率不断增加时，某个区域间振荡模态的阻尼比逐渐下降。

<figure class="dispatch-figure" markdown="1">

![联络线输送功率与振荡阻尼的关系]({{ '/assets/img/blog/stability-constrained-power-system-operation/stability-dispatch-chat-08.svg' | relative_url }}){: .rounded .bg-white .dispatch-chart }

<figcaption markdown="1">

**图 7　联络线输送功率与振荡阻尼的关系**

*假设性关系曲线；实际阻尼比与输电功率之间不一定是单调关系。*

</figcaption>

</figure>

即使联络线的热稳定容量为 2000 MW，也可能由于小扰动稳定性要求，只允许运行在 1500 MW。

那么实际调度约束就需要改为：

$$
P_{\mathrm{tie}}\leq
\min(P_{\mathrm{thermal}}^{\max},
P_{\mathrm{oscillation}}^{\max})
$$

从工程角度看，这就是稳定性分析决定输电断面极限，再由输电断面极限决定实时经济调度。

## 七、电压稳定性在优化调度中的应用
{: #section-7}

**Voltage Stability-Constrained Optimal Power Flow（VSCOPF）**

### 7.1 电压约束不等于电压稳定约束

在传统 AC-OPF 中，一般存在节点电压约束：

$$
V_i^{\min}\leq V_i\leq V_i^{\max}
$$

但是，当前节点电压满足要求，并不代表系统具有足够的电压稳定裕度。

例如，两个运行方案的负荷节点电压均为 0.98 p.u.，但一个方案只允许负荷继续增加 2%，另一个方案允许增加 30%。

这两个运行方案的电压安全程度显然不同。

### 7.2 基于 P-V 曲线的电压稳定裕度

<figure class="dispatch-figure" markdown="1">

![P-V 曲线与电压崩溃临界点]({{ '/assets/img/blog/stability-constrained-power-system-operation/stability-dispatch-chat-09.svg' | relative_url }}){: .rounded .bg-white .dispatch-chart }

<figcaption markdown="1">

**图 8　P-V 曲线与电压崩溃临界点**

*通过连续潮流等方法确定当前运行点距离电压稳定极限的裕度。*

</figcaption>

</figure>

定义负荷增长参数：

$$
P_{L,i}(\mu)=(1+\mu)P_{L,i}^{0}
$$

$$
Q_{L,i}(\mu)=(1+\mu)Q_{L,i}^{0}
$$

通过连续潮流（Continuation Power Flow，CPF），在指定负荷增长方向、发电调节方式及无功限值下，可以得到系统的临界负荷增长参数：

$$
\mu_{\mathrm{crit}}(\mathbf x_t)
$$

然后建立：

$$
\boxed{
\mu_{\mathrm{crit},c}(\mathbf x_t)
\geq\mu^{\min}
}
$$

例如，要求在预设故障后，系统仍然能够承受一定比例的负荷增长。

另一种建模方式，是在优化模型中同时建立当前运行点和一个更高负荷水平下的潮流方程，并要求后者在相应的高电压运行分支上具有可行解。其有效性依赖于所采用的稳定性判据和负荷增长假设。

2024 年发表于 Applied Energy 的 *Multi-period voltage stability-constrained optimal power flow with uncertainties*，就将交流潮流、连续潮流和新能源不确定性纳入多时段优化调度。[^ref-08]

### 7.3 无功备用约束

电压稳定性与系统的无功支撑能力密切相关。

可以定义发电机的向上无功备用：

$$
R_{Q,i,t}=Q_i^{\max}(P_{i,t},V_{i,t})-Q_{i,t}
$$

对于某个关键区域 $$ \mathcal A $$，设置：

$$
\sum_{i\in\mathcal A}R_{Q,i,t}
\geq R_{Q,\mathcal A}^{\min}
$$

不过，简单地将无功备用相加只是代理约束。更准确的模型需要考虑无功支撑的位置、电压灵敏度、励磁极限和网络传输能力。

这会产生以下调度需求：降低部分发电机有功出力以释放无功容量、投入同步调相机、优化 STATCOM/SVC 的运行点，以及调整区域间输电功率。

### 7.4 动态电压稳定约束

对于故障后的电压恢复问题，还可以使用：

$$
V_{i,c}(\tau;\mathbf x_t)
\geq V_i^{\mathrm{envelope}}(\tau)
$$

其中 $$ V_i^{\mathrm{envelope}}(\tau) $$ 表示允许的电压恢复包络。

<figure class="dispatch-figure" markdown="1">

![动态电压恢复轨迹]({{ '/assets/img/blog/stability-constrained-power-system-operation/stability-dispatch-chat-10.svg' | relative_url }}){: .rounded .bg-white .dispatch-chart }

<figcaption markdown="1">

**图 9　动态电压恢复轨迹**

*定性示意：故障后的电压轨迹需要满足相应的动态电压恢复标准，而非仅满足故障前的电压上下限。*

</figcaption>

</figure>

这类约束尤其适合研究新能源、储能和动态无功补偿设备的协同优化调度。

## 八、高比例新能源下的新型稳定性约束
{: #section-8}

这一部分是传统稳定性约束调度向新型电力系统运行优化发展的重要方向。

随着大量跟网型变流器（GFL）和构网型变流器（GFM）接入，电力系统的稳定性不再仅仅由同步发电机的机电动态决定。

### 8.1 系统强度约束

**System Strength-Constrained Unit Commitment**

对于单个新能源并网点，短路比（Short Circuit Ratio，SCR）常被用来衡量电网强弱。

$$
SCR_i=\frac{S_{\mathrm{sc},i}}{S_{\mathrm{rated},i}}
$$

其中：

$$
S_{\mathrm{sc},i}\approx
\frac{V_{i,\mathrm{nom}}^2}{|Z_{\mathrm{th},i}|}
$$

$$ S_{\mathrm{sc},i} $$ 为相应节点的短路容量，$$ Z_{\mathrm{th},i} $$ 为等效电网阻抗。

同步机的开停机状态以及网络拓扑发生变化时，节点的等效阻抗也会改变。

因此，可以构建：

$$
\boxed{
SCR_i(u_t,\mathrm{Topology}_t)
\geq SCR_i^{\min}
}
$$

对于多馈入新能源系统，还可以研究广义短路比（gSCR）、加权短路比等指标。

需要注意，经典 SCR 通常以额定容量为分母；如果采用实际运行出力构造运行短路比指标，应当明确其定义和适用条件。SCR 也不能完整反映所有控制器之间的动态交互，满足某个 SCR 阈值不等于一定稳定。

### 8.2 变流器驱动稳定约束

跟网型变流器通常依赖锁相环（PLL）等控制机制与电网保持同步。在弱电网条件下，多个变流器之间的控制交互可能引发振荡甚至失稳。

于是，可以进一步研究：

$$
\max_i\operatorname{Re}
\left[
\lambda_i(A_{\mathrm{IBR}}(\mathbf x_t))
\right]
\leq-\alpha
$$

其中，$$ A_{\mathrm{IBR}} $$ 包含相关变流器的动态模型和控制器状态。

还可以利用阻抗建模与广义 Nyquist 判据等方法，提取适合优化使用的稳定性裕度。

2023 年，Luo 等人发表了 *Converter-driven stability constrained unit commitment considering dynamic interactions of wind generation*，研究将风电变流器的动态交互与变流器驱动稳定约束纳入机组组合。[^ref-09]

这说明，变流器稳定性已经不只是设备控制层面的问题，也可以成为系统运行调度层面的决策约束。

### 8.3 构网型储能参与稳定性优化调度

传统储能优化主要考虑充放电计划、电价套利、削峰填谷以及 SOC 约束。

未来则可以进一步考虑储能所提供的稳定性服务。

<div class="dispatch-table-scroll" markdown="1">

| 稳定性服务 | 调度内容 |
| --- | --- |
| 能量服务 | 充放电、削峰填谷、能量平衡 |
| 频率支撑 | 快速频率响应、虚拟惯量 |
| 电压支撑 | 动态无功、故障后电压恢复 |
| 构网支撑 | 建立电压和频率参考、增强电网运行韧性 |

</div>

由此，储能调度的决策变量可以进一步扩展为：

$$
\mathbf x_t^{ESS}=
[P_t,Q_t,SOC_t,R_t^{FFR},
H_t^{vir},u_t^{GFM}]
$$

其中，虚拟惯量、构网模式等只有在实际设备支持在线调整时，才能作为调度决策变量。

储能提供这些服务并不是没有代价的。例如，预留快速频率响应容量时：

$$
P_t^{ESS}+R_t^{FFR}
\leq P_{\max}^{ESS}
$$

还需要预留足够的能量：

$$
R_t^{FFR}T_{\mathrm{sustain}}
\leq E_t^{\mathrm{available}}
$$

式中时间和能量需要采用一致单位。此外，变流器有功和无功支撑能力之间也存在容量耦合：

$$
P_t^2+Q_t^2\leq S_{\max}^2
$$

因此，同一台储能设备的有功调度、调频、无功支撑和构网运行需要协同优化，避免重复计算同一份可用容量。

2026 年发表的一项相关研究，已经将构网型资源、节点频率安全以及运行状态相关的广义短路比约束联合纳入 OPF，研究频率安全与系统强度之间的耦合。[^ref-10]

## 九、如何将复杂的稳定性约束转化为可求解的优化问题？
{: #section-9}

这是整个研究方向中最核心的方法论。

目前可以将主要技术路线归纳为以下六类。

### 9.1 方法一：基于物理机理的解析约束

**Physics-based Analytical Reformulation**

从动态方程出发，通过模型简化和数学推导，得到显式代数表达式。

例如：

$$
E\geq\frac{f_0\Delta P}{2r^{\max}}
$$

$$
ER\geq
\frac{f_0(\Delta P)^2T_R}
{4\Delta f^{\max}}
$$

其优点是物理含义明确、可解释性强，容易与 MILP、SOCP 等优化框架结合。

最主要的限制是简化模型可能无法充分反映复杂电网的局部动态、非线性控制及设备限幅。

尤其适用于惯量、聚合频率响应和部分等值系统的稳定性建模。

### 9.2 方法二：动态方程离散化

**Dynamic Equation Discretization**

将所有时域动态方程直接离散化为代数约束，形成一个统一的优化问题。

$$
\min_{\mathbf x,\mathbf z,\mathbf v}
C(\mathbf x)
$$

同时满足静态潮流、动态方程和稳定性判据。

优点是可以保留较为详细的动态模型，缺点是变量和约束数量庞大，并且通常具有很强的非凸性。

更适合中小规模系统的精细优化研究，或者作为其他简化方法的对照基准。

### 9.3 方法三：基于灵敏度的稳定性约束

**Sensitivity-Based Stability Constraints**

假设在当前运行点 $$ \mathbf x^0 $$ 下，稳定裕度为 $$ M^0 $$。

可以进行局部一阶展开：

$$
M(\mathbf x)\approx
M^0+\nabla M(\mathbf x^0)^T
(\mathbf x-\mathbf x^0)
$$

得到：

$$
M^0+\mathbf S_M^T\Delta\mathbf x
\geq M^{\min}
$$

随后求解新的调度方案，再计算新的稳定裕度和灵敏度，迭代更新。

这种方法的关键是获取：

$$
\frac{\partial M}{\partial P_i},
\quad
\frac{\partial M}{\partial Q_i},
\quad
\frac{\partial M}{\partial R_i}
$$

即每一个调度变量对稳定性的边际影响。

但必须注意，一阶近似通常只在局部有效，需要配合信赖域、步长控制和重新仿真，不能将局部近似直接视为全局安全边界。

### 9.4 方法四：稳定性校验与分解算法

**Decomposition-Based Optimization**

这是非常符合实际调度流程的技术路线。

将整个问题分为主问题和稳定性子问题。

**稳定性约束调度的迭代求解框架**

<figure class="dispatch-figure" markdown="1">

![稳定性校验与分解算法流程]({{ '/assets/img/blog/stability-constrained-power-system-operation/stability-assessment-decomposition.svg' | relative_url }}?v=2){: .rounded .bg-white .dispatch-flowchart }

</figure>

假设在第 $$ k $$ 次迭代中发现某个故障场景不满足稳定性约束。

可尝试生成如下局部修正约束：

$$
M(\mathbf x^k)
+
\mathbf S_M^T(\mathbf x-\mathbf x^k)
\geq M^{\min}
$$

然后将其加入主问题。

常见的相关技术包括 Benders 分解、广义 Benders 分解、逻辑型 Benders 分解和约束生成方法。

不过，对于非凸动态稳定性问题，普通灵敏度线性化并不自动构成全局有效的 Benders 割，需要专门论证割的有效性和算法的收敛性。

2023 年出版的专著 *Stability-Constrained Optimization for Modern Power System Operation and Planning* 中，暂态稳定约束机组组合章节就采用了主问题负责 UC、子问题负责稳态安全及暂态稳定校验的分解框架。[^ref-11]

### 9.5 方法五：基于数据驱动的稳定性代理模型

**Data-Driven Stability Surrogate**

假设经过大量动态仿真，可以得到以下训练数据：

$$
\mathcal D=
\{(\mathbf x^{(n)},M^{(n)})\}_{n=1}^{N}
$$

训练一个机器学习模型：

$$
\widehat M=\mathcal N_\theta(\mathbf x,c)
$$

使其学习调度运行点与稳定性指标之间的关系。

然后在调度中增加：

$$
\widehat M(\mathbf x,c)
\geq M^{\min}+\varepsilon
$$

其中 $$ \varepsilon $$ 是用于降低代理模型误差风险的安全裕度。

<figure class="dispatch-figure" markdown="1">

![动态仿真样本]({{ '/assets/img/blog/stability-constrained-power-system-operation/stability-dispatch-chat-11.svg' | relative_url }}){: .rounded .bg-white .dispatch-small-chart }

<figcaption markdown="1">

**图 10　动态仿真样本**

*学习稳定与不稳定运行点的分布*

</figcaption>

</figure>

<figure class="dispatch-figure" markdown="1">

![可嵌入优化的稳定域]({{ '/assets/img/blog/stability-constrained-power-system-operation/stability-dispatch-chat-12.svg' | relative_url }}){: .rounded .bg-white .dispatch-small-chart }

<figcaption markdown="1">

**图 11　可嵌入优化的稳定域**

*提取保守的稳定性边界约束*

</figcaption>

</figure>

这里有一个非常重要的区别：

传统机器学习稳定性研究通常是：

$$
\text{运行点}\longrightarrow
\text{稳定性预测}
$$

而稳定性约束调度需要实现：

$$
\text{稳定性预测模型}\longrightarrow
\text{优化约束}\longrightarrow
\text{最优运行点}
$$

后者对机器学习模型提出了更高要求，包括可嵌入优化、可求解、误差可控、边界附近预测可靠，以及适应未见过的运行场景。

例如，采用 ReLU 神经网络时，其激活函数：

$$
y=\max(0,z)
$$

可以通过辅助变量及整数变量，在具备适当变量上下界时转换为 MILP 形式。输入凸神经网络（ICNN）在特定约束方向下则可以进一步利用凸结构。

Wu 和 Wang 发表于 IEEE Transactions on Neural Networks and Learning Systems 2024 年卷期的 *Transient Stability-Constrained Unit Commitment Using Input Convex Neural Network*，就是将 ICNN 与暂态稳定约束机组组合及分解求解相结合的代表性论文。[^ref-12]

### 9.6 方法六：动态安全域与断面极限

**Dynamic Security Region / Stability-Constrained Transfer Limit**

这种方法在实际电网中尤其重要。

通过离线或者在线稳定性分析，得到某一类运行方式下的安全边界，例如：

$$
a_1P_1+a_2P_2+\cdots+a_nP_n
\leq b
$$

或者：

$$
P_{\mathrm{interface}}
\leq P_{\mathrm{stability}}^{\max}
$$

然后将其直接嵌入现有的 SCUC 或 SCED。

它的优点是不需要大幅修改已有调度系统，缺点是固定稳定边界可能过于保守，难以适应快速变化的新能源出力、机组组合和网络拓扑。

因此，进一步的研究方向是建立时变稳定边界：

$$
P_{\mathrm{stability},t}^{\max}
=
F(u_t,P_t^{RES},\mathrm{Topology}_t,\ldots)
$$

### 9.7 不同方法的综合比较

<div class="dispatch-table-scroll" role="region" aria-label="稳定性约束求解方法比较" tabindex="0" markdown="1">

| 方法 | 物理可解释性 | 计算效率潜力 | 主要局限 |
| --- | --- | --- | --- |
| 解析约束 | 高 | 高 | 依赖动态模型简化 |
| 动态方程离散化 | 高 | 较低 | 计算规模大、非凸 |
| 灵敏度方法 | 高 | 较高 | 局部近似、需迭代 |
| 分解优化 | 较高 | 较高 | 割的有效性及收敛性 |
| 数据驱动代理 | 取决于模型 | 较高 | 泛化能力与安全保证 |
| 动态安全域 | 较高 | 高 | 边界保守性及更新问题 |
{: .dispatch-wide-table }

</div>

这些方法并不是相互排斥的。一个有实际应用潜力的调度框架，往往结合物理解析、数据驱动、分解优化以及最终的高精度动态校验。

## 十、稳定性在实际电网调度中是如何应用的？
{: #section-10}

前面介绍的内容不仅是学术研究，在实际电网运行中也有非常明确的应用形式。

### 10.1 稳定约束决定输电断面功率

以一个简化的两区域电力系统为例。

<figure class="dispatch-figure" markdown="1">

![两区域电力系统与输电极限]({{ '/assets/img/blog/stability-constrained-power-system-operation/stability-dispatch-chat-13.svg' | relative_url }}){: .rounded .bg-white .dispatch-chart }

<figcaption markdown="1">

**图 12　两区域电力系统与输电极限**

</figcaption>

</figure>

传统经济调度模型为：

$$
\min 20P_A+50P_B
$$

满足：

$$
P_A+P_B=1000
$$

传统热容量约束：

$$
P_A\leq900
$$

稳定性分析表明，在特定故障条件下，区域 A 的输送功率不能超过 650 MW。

因此增加：

$$
P_A\leq650
$$

得到如下结果。

<div class="dispatch-table-scroll" role="region" aria-label="两区域调度方案比较" tabindex="0" markdown="1">

| 调度方案 | A 区出力 | B 区出力 | 运行成本 |
| --- | ---: | ---: | ---: |
| 传统经济调度 | 900 MW（90%） | 100 MW（10%） | 23,000 元/h |
| 稳定性约束调度 | 650 MW（65%） | 350 MW（35%） | 30,500 元/h |
{: .dispatch-wide-table }

</div>

**稳定性约束造成的额外运行成本：7,500 元/h**

*增加约 32.6%。以上为忽略网损和其他成本的教学算例。*

这就是稳定性在经济调度中的直接应用。

而如果通过构网型储能、动态无功支撑、网络增强等技术，使稳定输电极限从 650 MW 提升到 750 MW，就能够节省：

$$
(750-650)\times(50-20)
=3000\ \text{元/h}
$$

因此，稳定性支撑技术不仅有技术价值，也有可以量化的运行经济价值。

### 10.2 美国 ERCOT：通用输电约束

美国得克萨斯州电力可靠性委员会 ERCOT 使用 Generic Transmission Constraints（GTCs，通用输电约束）来管理不能直接通过传统线路热容量约束描述的稳定性和其他非热限制。

ERCOT 在 2020 年发布的技术白皮书 *Use of Generic Transmission Constraints in ERCOT* 中，明确介绍了如何将稳定性分析得到的运行极限转换为区域间潮流约束，再通过安全约束经济调度（SCED）进行市场化管理。极限可以根据系统条件，由离线研究确定或者通过在线工具计算。[^ref-13]

其数学形式可以概括为：

$$
\sum_{l\in\mathcal L_c}a_lF_{l,t}
\leq GTL_{c,t}
$$

其中 GTL 是对应的通用输电极限。

这是稳定性分析与实际电力市场调度相结合的非常典型的案例。

[ERCOT 官方技术白皮书](https://www.ercot.com/files/docs/2020/07/31/The_Use_of_GTCs_in_ERCOT_July_2020.pdf)

### 10.3 澳大利亚 AEMO：惯量与系统强度约束

澳大利亚能源市场运营机构 AEMO 发布的输电极限资料中，包含低惯量条件下的频率控制辅助服务需求，以及不同非同步发电水平下、满足系统强度要求的同步机组合条件。[^ref-14]

类似要求可以抽象为：

$$
\sum_{i\in\mathcal G_{\mathrm{local}}}
u_{i,t}\geq N_{\min}
$$

更详细的模型还会考虑具体机组组合、新能源出力水平、网络方式及同步调相机运行状态，而不仅仅限制机组数量。

这说明系统强度可以直接决定：

哪些机组必须开机、允许接纳多少新能源，以及需要配置多少独立的稳定性支撑资源。

[AEMO 官方输电极限资料](https://www.aemo.com.au/energy-systems/electricity/national-electricity-market-nem/system-operations/congestion-information-resource/limits-advice)

### 10.4 英国 NESO：稳定性辅助服务市场

英国国家能源系统运营机构 NESO 建设稳定性服务市场，目的是以经济高效的方式获得惯量、短路容量等稳定性支撑，并减少对传统同步发电机为稳定性而额外开机的依赖。[^ref-15]

这实际上体现了一个重要的发展趋势：

过去，稳定性支撑是常规同步机发电过程中的附带产物；未来，稳定性支撑可以成为一种独立的、能够进行采购和联合优化的运行资源。

[英国 NESO 官方稳定性市场](https://www.neso.energy/industry-information/balancing-services/stability-market)

## 十一、如何建立一个完整的稳定性约束优化调度模型？
{: #section-11}

如果将上述内容统一起来，可以构建一个面向高比例新能源电力系统的日前优化调度框架。

### 11.1 目标函数

$$
\begin{aligned}
\min\quad
C_{\mathrm{total}}={}&
C_{\mathrm{generation}}
+C_{\mathrm{startup}}\\
&+C_{\mathrm{reserve}}
+C_{\mathrm{curtailment}}\\
&+C_{\mathrm{ESS}}
+C_{\mathrm{stability}}
\end{aligned}
$$

这里的稳定性服务成本应对应实际增加的资源采购或运行成本，避免与机组、备用和储能成本重复计算。

### 11.2 决策变量

<div class="dispatch-table-scroll" markdown="1">

| 变量 | 含义 |
| --- | --- |
| $$ u_{i,t} $$ | 机组开停机状态 |
| $$ P_{i,t},Q_{i,t} $$ | 发电机有功和无功出力 |
| $$ P_{w,t},P_{s,t} $$ | 风电、光伏消纳功率 |
| $$ P_{b,t}^{ch},P_{b,t}^{dis} $$ | 储能充放电功率 |
| $$ SOC_{b,t} $$ | 储能荷电状态 |
| $$ R_{i,t}^{PFR} $$ | 一次调频容量 |
| $$ R_{b,t}^{FFR} $$ | 快速频率响应容量 |
| $$ H_{b,t}^{vir} $$ | 可调虚拟惯量参数 |
| $$ u_{b,t}^{GFM} $$ | 支持切换的储能构网运行状态 |

</div>

### 11.3 约束体系

- **第一层：传统物理运行约束** 功率平衡、交流或直流潮流、设备容量、爬坡、储能 SOC、机组最小开停机时间。
- **第二层：稳态安全约束** N-1 故障后潮流、线路热极限、节点电压和备用可交付性。
- **第三层：动态稳定性约束** RoCoF、频率最低点、暂态功角裕度、振荡阻尼、电压恢复和变流器稳定性。
- **第四层：不确定性约束** 风光预测误差、负荷变化、设备故障、动态模型参数误差。

完整的模型可以写为：

$$
\begin{aligned}
\min_{\mathbf x}\quad&C_{\mathrm{total}}(\mathbf x)\\
\text{s.t.}\quad&
\mathbf x\in\Omega_{\mathrm{UC/OPF}}\\
&\mathbf x\in\Omega_{\mathrm{N-1}}\\
&M_{\mathrm{freq},t,c}\geq M_{\mathrm{freq}}^{\min}\\
&M_{\mathrm{angle},t,c}\geq M_{\mathrm{angle}}^{\min}\\
&M_{\mathrm{voltage},t,c}\geq M_{\mathrm{voltage}}^{\min}\\
&M_{\mathrm{osc},t,c}\geq M_{\mathrm{osc}}^{\min}\\
&M_{\mathrm{IBR},t,c}\geq M_{\mathrm{IBR}}^{\min}\\
&\forall t,c
\end{aligned}
$$

不同研究可以根据其目标，只考虑其中一种稳定性，也可以研究多种稳定性的联合约束。

### 11.4 新能源不确定性下的稳定约束

假设新能源预测误差为 $$ \xi $$。

则实际稳定性裕度变为：

$$
M(\mathbf x,\xi,c)
$$

鲁棒优化要求：

$$
M(\mathbf x,\xi,c)\geq M^{\min},
\quad\forall\xi\in\mathcal U
$$

即在给定不确定性集合内都满足稳定性要求。

机会约束则可以表示为：

$$
\Pr_{\xi}
\left\{
M(\mathbf x,\xi,c)\geq M^{\min}
\right\}
\geq1-\epsilon
$$

这里可以针对每一种规定的故障场景设置概率要求，也可以构建联合机会约束，两者的整体风险含义不同。

研究难点就在于：新能源不确定性不仅影响功率平衡，也会改变系统惯量、潮流分布、运行点以及稳定边界。

所以，传统的新能源随机优化调度方法需要进一步扩展到动态安全层面。

## 参考文献
{: #references}

[^ref-02]: [IEEE Xplore／DOI](https://doi.org/10.1109/TPWRS.2020.3041774)。
[^ref-03]: [Optimal Portfolio of Distinct Frequency Response Services in Low-Inertia Systems](https://doi.org/10.1109/TPWRS.2020.2997194)。
[^ref-04]: [Simultaneous Scheduling of Multiple Frequency Services in Stochastic Unit Commitment](https://doi.org/10.1109/TPWRS.2019.2905037)。
[^ref-05]: [Part I：理论](https://doi.org/10.1109/TPWRS.2021.3073083) · [Part II：机组组合应用](https://doi.org/10.1109/TPWRS.2021.3073077)。
[^ref-06]: [Gan、Thomas 和 Zimmerman（2000）](https://doi.org/10.1109/59.867137)。
[^ref-07]: [IEEE Xplore：Small-Signal Stability Constrained Optimal Power Flow Considering Eigenvalue Distribution](https://xplorestaging.ieee.org/document/10416321)。
[^ref-08]: [Applied Energy：Multi-period voltage stability-constrained optimal power flow with uncertainties](https://www.sciencedirect.com/science/article/pii/S030626192400905X)。
[^ref-09]: [International Journal of Electrical Power & Energy Systems：Converter-driven stability constrained unit commitment](https://doi.org/10.1016/j.ijepes.2022.108614)。
[^ref-10]: [ScienceDirect：构网型资源、节点频率安全与广义短路比](https://www.sciencedirect.com/science/article/pii/S014206152600637X)。
[^ref-11]: [Wiley Online Library：Transient Stability-Constrained Unit Commitment](https://onlinelibrary.wiley.com/doi/10.1002/9781119848899.ch8)。
[^ref-12]: [Wu 和 Wang（2024）](https://doi.org/10.1109/TNNLS.2023.3291673)。
[^ref-13]: [ERCOT 技术白皮书](https://www.ercot.com/files/docs/2020/07/31/The_Use_of_GTCs_in_ERCOT_July_2020.pdf)。
[^ref-14]: [AEMO：Limits advice](https://www.aemo.com.au/energy-systems/electricity/national-electricity-market-nem/system-operations/congestion-information-resource/limits-advice)。
[^ref-15]: [NESO 稳定性市场](https://www.neso.energy/industry-information/balancing-services/stability-market) · [NESO 稳定性市场设计](https://www.neso.energy/about/our-projects/stability-market-design)。
