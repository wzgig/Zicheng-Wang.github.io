---
layout: post
title: 电力系统稳定性分类
date: 2026-12-07 00:00:00 +0800
lang: zh-CN
description: 基于 IEEE PES 扩展框架梳理五类电力系统稳定性的主导机理、建模方法及评估判据。
tags:
- power-system-stability
- power-system-dynamics
related_posts: false
---

<link rel="stylesheet" href="{{ '/assets/css/stability-dispatch.css' | relative_url }}">

电力系统稳定性指系统从给定初始工况出发，受扰后恢复运行平衡、主要变量保持有界且系统整体基本完整的能力。IEEE/CIGRE 联合工作组于 2004 年以主导失稳机理、扰动幅度和考察时段为依据，建立功角、电压和频率三类框架。IEEE PES-TR77（2020）及其期刊论文（2021）进一步纳入变流器驱动稳定与谐振稳定，以覆盖高比例电力电子设备接入后增强的控制交互和电磁动态。五类现象可在同一扰动中耦合，模型取舍取决于主导机理及其参与变量。〔1–3〕

## IEEE PES 扩展分类

<div class="dispatch-table-scroll" markdown="1">

| 类别 | 主导机理 | 主要观测量 |
| --- | --- | --- |
| 功角稳定 | 同步机间的同步转矩与阻尼转矩 | 相对功角、转速差、电磁功率 |
| 电压稳定 | 负荷恢复、网络输送能力与电压支撑的耦合 | 母线电压、无功注入、负荷功率 |
| 频率稳定 | 同步区域的有功功率失衡及调频响应 | 系统频率、频率变化率、净有功缺额 |
| 变流器驱动稳定 | 变流器控制与电网或其他设备的动态交互 | 端口电压与电流、控制状态、相位 |
| 谐振稳定 | 电气网络或机械轴系中的模态耦合与能量交换 | 电压电流频谱、轴系转矩、模态阻尼 |

</div>

### 功角稳定

在无损网络及恒定电压幅值的假设下，单机无穷大系统的转子运动方程和功角关系（图 1）为

$$
\frac{2H}{\omega_s}\frac{\mathrm d^2\delta}{\mathrm dt^2}
+D\frac{\mathrm d\delta}{\mathrm dt}=P_m-P_e,
\qquad P_e=\frac{EV}{X}\sin\delta .
$$

$$ H $$ 为惯性时间常数，$$ \omega_s $$ 为同步电角速度，$$ \delta $$ 为相对功角，$$ D $$ 为对应于 $$ \dot{\delta} $$ 的等效阻尼系数。$$ P_m $$ 和 $$ P_e $$ 分别为标幺机械输入功率和电磁输出功率，$$ E $$、$$ V $$ 及 $$ X $$ 分别为内电势、无穷大母线电压和等效电抗。故障期间的正功率差使转子加速，故障切除后的网络与控制条件决定系统可提供的减速作用。〔1–3〕

<figure class="dispatch-figure" markdown="1">

![正弦功角曲线与恒定机械功率线的两个交点]({{ '/assets/img/blog/power-system-stability-classification/stability-power-angle.png' | relative_url }}){: .rounded .bg-white .dispatch-chart loading="lazy" }

<figcaption markdown="1">

图 1　单机无穷大系统的功角特性。正阻尼下，正斜率交点局部渐近稳定，负斜率交点不稳定。$$ 90^\circ $$ 对应该模型的最大传输功率。

</figcaption>
</figure>

**小扰动功角稳定**由运行点附近的同步特性与阻尼决定。同步转矩不足可导致非振荡失稳，阻尼转矩不足可导致振荡失稳。局部和区域间机电模态的典型频率约为 0.1–2.5 Hz，可用特征值、参与因子与阻尼转矩分析。**暂态功角稳定**涉及大扰动下的非线性同步过程，包括首摆和多摆失步。临界故障切除时间可由非线性时域仿真确定，也可在适用条件下用等面积定则、扩展等面积定则（EEAC）或暂态能量函数估计。多机系统的稳定判定以相对功角轨迹为依据。〔1–3, 5〕

对于节点电压相角差 $$ \delta_{ij} $$，有 $$ \dot{\delta}_{ij}=2\pi(f_i-f_j) $$。相对同步取决于节点间的频率差及其累积效应，同步区域的公共频率偏移由净有功功率失衡及调节响应决定。因此，机组维持相对同步时，孤岛仍可因净有功缺额发生整体降频。〔1, 3〕

### 电压稳定

电压稳定取决于扰动后负荷需求、网络输送能力、无功支撑和电压控制之间的动态平衡。按扰动幅度可分为小扰动与大扰动电压稳定，按参与过程的时间尺度可分为短期与长期电压稳定。短期动态主要涉及感应电动机堵转、变流器限流及故障后电压恢复。长期动态主要涉及负荷恢复、有载调压变压器和发电机过励限制。在变流器限流期间，有功与无功电流的分配直接影响电压支撑。〔1–3〕

<figure class="dispatch-figure" markdown="1">

![两节点系统 P–V 曲线及运行点到鼻点的有功裕度]({{ '/assets/img/blog/power-system-stability-classification/stability-pv-margin.png' | relative_url }}){: .rounded .bg-white .dispatch-chart loading="lazy" }

<figcaption markdown="1">

图 2　无损两节点系统在负荷无功为零时的静态 P–V 曲线。绿色双箭头表示给定增载路径上运行点至鼻点的有功负荷裕度。

</figcaption>
</figure>

连续潮流与 P–V 曲线用于求给定增载路径上的静态负荷裕度（图 2），Q–V 曲线用于评估指定母线的无功裕度。潮流雅可比矩阵及电压灵敏度适用于运行点附近的筛查。涉及电动机堵转、保护动作和限流切换时，应采用保留相应动态与离散逻辑的时域模型，评估最低电压及恢复时间。〔1–3〕

### 频率稳定

以单一等效频率表征同步区域时，简化的聚合频率模型为

$$
\frac{2H_{\mathrm{sys}}}{f_0}
\frac{\mathrm d\Delta f}{\mathrm dt}
=\Delta P-D_f\Delta f .
$$

$$ \Delta f=f-f_0 $$ 为相对额定频率的偏差，单位为 Hz。$$ H_{\mathrm{sys}} $$ 为统一功率基准下的等效惯性时间常数，单位为 s。$$ \Delta P $$ 表示由功率扰动和调频响应共同决定的净注入功率变化，以标幺值（p.u.）计，注入增加取正。$$ D_f $$ 为负荷频率阻尼系数，单位为 p.u./Hz。对于相同的瞬时有功缺额，在频率偏差和调频响应尚可忽略时，初始频率变化率（RoCoF）的绝对值与 $$ H_{\mathrm{sys}} $$ 成反比（图 3）。〔1–3〕

<figure class="dispatch-figure" markdown="1">

![相同功率损失和调频参数下两种惯量的频率响应]({{ '/assets/img/blog/power-system-stability-classification/stability-frequency-response.png' | relative_url }}){: .rounded .bg-white .dispatch-chart loading="lazy" }

<figcaption markdown="1">

图 3　聚合模型下 $$ H_{\mathrm{sys}}=2 $$ s 和 $$ 5 $$ s 的频率响应。额定频率为 50 Hz，有功缺额为 0.06 p.u.，负荷频率阻尼为 0.02 p.u./Hz，一阶调频环节的增益和时间常数分别为 0.24 p.u./Hz 和 1.7 s。圆点标示频率最低点。

</figcaption>
</figure>

短期频率评估考虑惯量、快速频率响应、一次调频及低频减载，主要指标为 RoCoF、频率极值和准稳态频差。长期评估关注调节资源能否持续供给并恢复有功平衡。变流器可提供虚拟惯量与快速频率响应，其可交付功率和持续时间受电流限值、功率裕量及可用能量约束。〔1–3〕

### 变流器驱动稳定

变流器控制与网络、同步机或其他变流器耦合，产生跨频段的动态交互。跟网型（GFL）变流器的锁相环（PLL）根据并网点电压估计相角，估计相角又经电流控制与电网阻抗反馈至该电压。在弱电网中，反馈特性对控制参数、网络阻抗和运行点敏感。构网型（GFM）变流器由自身控制形成电压相角，其同步动态受功率控制、网络条件与限流逻辑共同影响。〔2, 3, 7〕

IEEE PES 框架将 PLL、直流电压外环、功率外环和功率同步控制等相关现象归入慢速交互，其典型特征频率低于 10 Hz。快速交互主要涉及电流或电压内环、数字延时、电感–电容–电感（LCL）滤波器和网络的频率依赖特性，典型频率为数十至数百赫兹，部分可达千赫兹量级。这些典型频带随观测变量和控制实现而变化。〔2–4〕

状态空间分析可定位主导模态及参与状态。对于端口方向与源网划分使闭环特征关系为 $$ 1+Z_gY_c=0 $$ 的标量模型，回路增益为 $$ L=Z_g/Z_c $$，其中 $$ Z_g $$ 为电网阻抗，$$ Z_c=1/Y_c $$ 为变流器端口阻抗。奈奎斯特判据需计入开环右半平面极点，幅值交点本身不足以决定闭环稳定性。三相系统的频率耦合可通过 $$ dq $$ 域或序域矩阵阻抗及广义奈奎斯特判据处理。周期时变系统可采用谐波状态空间（HSS）分析，含限流与控制切换的大扰动过程需在非线性时域模型中验证。〔2–5〕

### 谐振稳定

**电气谐振**涉及网络储能元件与设备动态的耦合。理想 LC 回路的固有频率为 $$ f_r=1/(2\pi\sqrt{LC}) $$。谐振模态的稳定性取决于其净阻尼。串补系统中的感应发电机效应（IGE）及次同步控制相互作用（SSCI）属于代表性现象。控制环节参与提供负阻尼时，同一现象也涉及变流器驱动稳定。〔2–5, 8〕

**轴系扭振**涉及多质量轴系与电气网络之间的能量交换。典型现象包括次同步谐振（SSR）中的扭振相互作用，以及直流输电等控制设备参与的次同步扭振相互作用（SSTI）。频率扫描可定位候选频段，多质量块模型、复转矩系数、特征值和电磁暂态仿真可用于判定模态阻尼。Xu 等进一步按耦合模态归纳谐振机制，并讨论对应的分析和抑制方法。〔2, 3, 5, 8〕

宽频振荡是观测现象。若录波含有持续的 300 Hz 谱线，强迫谐波响应和自激振荡均可能产生该分量。两者的归因需结合激励源、自由响应包络及模态阻尼。〔4, 5, 8〕

## 扰动尺度、模型与判据

小扰动稳定性以运行点局部动力学为对象。当代数约束可局部消去时，线性化模型可写为 $$ \Delta\dot{x}=A\Delta x $$。消除参考相角对应的结构性零模态后，相关特征值实部均严格为负，是原非线性系统局部渐近稳定的充分条件，前提是模型在该平衡点附近满足相应的正则性与光滑性条件。对复共轭模态，振荡频率和阻尼比由特征值确定（图 4）

$$
\lambda=\sigma\pm\mathrm j\omega_d,\qquad
f_{\mathrm{osc}}=\frac{\omega_d}{2\pi},\qquad
\zeta=-\frac{\sigma}{\sqrt{\sigma^2+\omega_d^2}} .
$$

<figure class="dispatch-figure" markdown="1">

![同为 1 Hz 的三个模态响应分别增长、等幅和衰减]({{ '/assets/img/blog/power-system-stability-classification/stability-modal-damping.png' | relative_url }}){: .rounded .bg-white .dispatch-chart loading="lazy" }

<figcaption markdown="1">

图 4　振荡频率固定为 1 Hz 时的单模态自由响应。$$ \sigma<0 $$、$$ \sigma=0 $$ 和 $$ \sigma>0 $$ 分别对应衰减、等幅和增长。

</figcaption>
</figure>

大扰动稳定性取决于完整轨迹及事件序列。非线性时域分析需根据故障施加、切除及保护与控制动作分段求解 $$ \dot{x}=f(x,y,u) $$ 和 $$ 0=g(x,y,u) $$。小扰动阻尼约束与大扰动临界切除时间约束分别表征局部动态和给定故障下的暂态裕度。〔1–3〕

<div class="dispatch-table-scroll" markdown="1">

| 评估对象 | 主要模型或方法 | 判据或指标 |
| --- | --- | --- |
| 小扰动功角 | 机电暂态线性化、模态分析 | 特征值、阻尼比、参与因子 |
| 暂态功角 | 分段非线性机电暂态仿真 | 相对功角轨迹、临界切除时间 |
| 短期电压 | 动态负荷模型、详细相量域有效值模型（RMS）或电磁暂态模型（EMT） | 最低电压、恢复时间 |
| 长期电压 | 长期动态仿真、连续潮流 | 电压轨迹、负荷裕度、无功裕度 |
| 短期频率 | 聚合频率响应模型或多机动态模型 | RoCoF、频率极值 |
| 长期频率 | 调速、备用及功率调节模型 | 稳态频差、持续支撑能力 |
| 慢速变流器交互 | 状态空间、详细 RMS 或 EMT | 主导模态、阻尼比、稳定域 |
| 快速变流器交互 | 宽频阻抗、详细 EMT | 频域稳定裕度、振荡阻尼 |
| 谐振 | 频率扫描、轴系及电磁控制模型 | 模态频率、阻尼、轴系转矩 |

</div>

振荡周期、仿真步长和评估时窗分别由模态频率、最快需解析的动态与求解器、最慢需观测的响应决定。200 Hz 模态的振荡周期为 5 ms，其振幅演化可持续数秒。暂态功角、短期电压与短期频率的评估通常跨越亚秒至数十秒，长期电压和频率过程可延伸至分钟级。快慢环节的建模边界应随控制带宽、设备限值和扰动规模调整，必要时采用 RMS–EMT 联合仿真。〔1–3, 5〕

稳定性描述扰动后的动态行为。安全性还要求在给定事故条件下满足运行约束，例如故障后达到稳定平衡的系统仍可能存在持续线路过载。可靠性关注指定期间内满足负荷需求的能力，韧性关注严重事件下的承受、适应与恢复能力。〔1, 6〕

## 参考文献与标准

1. Kundur, P., et al. (2004). *Definition and Classification of Power System Stability*. IEEE Transactions on Power Systems, 19(3), 1387–1401. [DOI](https://doi.org/10.1109/TPWRS.2004.825981)
2. IEEE PES (2020). *Stability Definitions and Characterization of Dynamic Behavior in Systems with High Penetration of Power Electronic Interfaced Technologies*. PES-TR77. [技术报告](https://resourcecenter.ieee.org/publications/technical-reports/pes_tp_tr77_psdp_stability_051320)
3. Hatziargyriou, N., et al. (2021). *Definition and Classification of Power System Stability – Revisited & Extended*. IEEE Transactions on Power Systems, 36(4), 3271–3281. [DOI](https://doi.org/10.1109/TPWRS.2020.3041774)
4. 陈露洁，徐式蕴，孙华东，等（2021）。《高比例电力电子电力系统宽频带振荡研究综述》。中国电机工程学报，41(7)，2297–2309。DOI 10.13334/j.0258-8013.pcsee.191863。[期刊记录](https://opaj.napstic.cn/periodicalArticle/0120210402376011)
5. Lindner, M., et al. (2025). *Suitable Classification of Power System Stability Phenomena*. CIGRE Science & Engineering, No. 37. [开放全文](https://cse.cigre.org/cse-n037/suitable-classification-of-power-system-stability-phenomena.html)
6. IEC (2026). *IEC TS 63384-2:2026 — Power System Stability Control – Part 2: Guideline for quantitative assessment of power system stability and security*. [IEC 官方目录](https://webstore.iec.ch/en/publication/87053) · [公开预览](https://assets.vde-verlag.de/iec-normen/preview-pdf/info_iects63384-2%7Bed1.0%7Den.pdf)
7. Ávila-Martínez, R. E., et al. (2026). *Revisiting Angle Stability in Power Systems With Grid-Forming Power Converters*. IEEE Transactions on Power Systems, 41(5), 4033–4036. [DOI](https://doi.org/10.1109/TPWRS.2026.3703616) · [开放预印本](https://arxiv.org/abs/2605.19380)
8. Xu, H., Dimitrovski, R., & Lekić, A. (2026). *A Review of Resonance Stability Issues in Renewable-Dominated Power Systems: Mechanism-Based Classification, Analysis, and Mitigation*. International Journal of Electrical Power & Energy Systems, 182, 112194. [DOI](https://doi.org/10.1016/j.ijepes.2026.112194)
9. 国家标准全文公开系统。[GB 38755-2019](https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=1D988D54A435E864E67CAA13217E8A99) · [GB/T 40581-2021](https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=C1ECBFB7557D1E515707A57433A61C8D) · [GB/T 40615-2021](https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=2167D2D4F7DD5B341FE65B479FA41D34) · [GB/T 40587-2021](https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=A92FE746A9A14D2B7A87069822443CAE)
10. 徐政。《新型电力系统关键技术：五大动态特性研究》专辑特约主编寄语，专题页发布于 2023 年 6 月 5 日。[《电力自动化设备》专题页](https://dlzdhsb.alljournals.cn/dlzdhsb/ch/reader/view_news.aspx?id=20230605101847001)
