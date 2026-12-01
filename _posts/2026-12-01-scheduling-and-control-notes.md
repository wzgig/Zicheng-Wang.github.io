---
layout: post
title: 对调度控制文章的想法
date: 2026-12-01 11:58:00 +0800
lang: zh-CN
tags: [power-system-scheduling, microgrids, optimization]
description: 记录对调度与控制方法的初步理解，以及关于约束和功率轨迹的想法。
related_posts: false
---

## 对方法的初步理解

当前我大概理解的是这样一件事情：在每个0.1 秒的更新时刻，QP将u参考功率向量作为决策量进行优化，得到的最优u作为PEM的输入。在每一个离散的点经过PEM后，形成实际的功率-时间的轨迹。

## 有以下的想法

1. 关于约束条件，现有DC 母线电压上下限、超级电容充放电上下限
2. 重大的师兄讨论说，假设 15 分钟整的调度就会有 150 个点，能否算两条曲线：一个按照 15 分钟调度的参考值算得的功率曲线，150个点连起来；一个算实际执行中产生一定偏差后（如果有偏差），在 15 分钟内的功率曲线。之后把两条曲线作差，再对时间横轴积分，最后得到的这个变量要尽可能小。

[Download PDF]({{ '/assets/pdf/2026-12-01-scheduling-and-control-notes.pdf' | relative_url }})
