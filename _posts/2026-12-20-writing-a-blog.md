---
layout: post
title: 如何写好一篇 Blog
date: 2026-12-20 20:00:00 +0800
lang: zh-CN
description: 从一段电路笔记到一篇能让读者动笔的文章。How to Write a Good Blog Post · 中文 / English
tags:
- writing
related_posts: false
---

<link rel="stylesheet" href="{{ '/assets/css/writing-a-blog.css' | relative_url }}">
<script defer src="{{ '/assets/js/writing-a-blog.js' | relative_url }}"></script>

<div class="writing-paper" markdown="1">

<nav aria-label="Language and PDF" class="wp-bar">
<a href="#zh" lang="zh-CN">中文</a><a href="#en" lang="en">English</a>
<a href="{{ '/assets/pdf/writing-zh.pdf' | relative_url }}">中文 PDF ↓</a>
<a href="{{ '/assets/pdf/writing-en.pdf' | relative_url }}">English PDF ↓</a>
</nav>

<div id="zh" lang="zh" markdown="1">

**摘要**　写完一页笔记，试着合上它。朋友问起你今天学到了什么，你最想给他看哪一行？把那一行移到开头，往往就有了一篇文章的雏形。

## 01　先找到值得停下来的那一行

假设你刚学完 RC 电路，草稿里有这样一段话。

> 今天复习了一阶电路，学习了时间常数的定义，推导了电容充电公式，并计算了不同时间的电压。

这段话忠实地记录了一个下午。可要是朋友就在对面，你更可能拿起笔，在纸上写下两个数字。

**一秒后，电压升到了 63%。再等一秒，怎么才到 86%？**

这两个数字之间，藏着读者可以亲自做的一次预测。第一秒涨了 63 个百分点，第二秒还剩 37 个百分点，应该够了吧？如果你也有过这个念头，接下来的推导就有了用处。

## 02　让标题和第一段分工

《RC 电路学习笔记》适合当文件名。把它改成《电容第一秒充到 63%，第二秒能充满吗？》，读者就知道翻到最后应该能回答什么。

<aside><b>旁注</b>标题里写了“一秒”，正文就欠读者一个条件。换一个电阻，这个数字还成立吗？</aside>

第一段可以这样接下去。

**把一个没电的电容接到 5 V 的理想直流电源上。串联电阻取 10 kΩ，电容取 100 μF，两者相乘恰好是 1 秒。第一秒结束时，电容两端约有 3.16 V。下一秒还能增加多少？**

标题留下悬念，开头交代条件。现在，读者手里有了和作者相同的已知量。

## 03　把最难的一步放慢

这里最容易写下一句“由公式可得”。可读者真正想问的，恰好是这一步。

电容电压升高时，电阻两端的电压随之减小，充电电流也变小。每过一个时间常数，电容都会补上**当时剩余差值**的约 63.2%。

- 第一个 1 秒，差值是 5 V，补上约 3.16 V。
- 第二个 1 秒，差值只剩 1.84 V，再补上约 1.16 V，合计约 4.32 V。

写成公式，经过 n 个时间常数后，剩余电压差为 **5 exp(−n) V**。代入 n = 2，电容电压约为最终值的 86.5%。

<aside><b>旁注</b>先给读者看两行算术，再引入公式。这样，每个符号都能在前文找到对应的数字。</aside>

## 04　把最后一次计算留给读者

草稿的结尾原本是“通过这次学习，我加深了对时间常数的理解”。删掉它，换成一道只改一个条件的问题。

**如果把电阻换成 20 kΩ，通电两秒后，电容电压是多少？**

先停一下。电阻翻倍，时间常数也翻倍。两秒刚好走完一个时间常数，答案又回到了 3.16 V。开篇的“一秒”至此可以退场了。真正决定充电进度的是经过了几个时间常数。

写完自己的文章后，也可以做一次类似的测试。把最后一段遮住，看看前面的文字是否足够让读者独立走完最后一步。

## 05　发布前，读一遍删减版

只读标题、第一段和最后一段。如果标题问的是第二秒，开头却花了半页介绍电路史，就把历史挪到旁注。如果结尾突然谈起滤波器设计，就把它留下来，做下一篇的开头。

最后，把文章发给一个没看过草稿的人，问一句“你读到哪里需要回头看？”他指给你的那一行，通常就是下一稿最值得多写两句的地方。

## 延伸阅读

[George Orwell · Politics and the English Language](https://www.orwellfoundation.com/the-orwell-foundation/orwell/essays-and-other-works/politics-and-the-english-language/) — 修改时，检查那些写起来很顺、读完却看不到具体事物的句子。

[OpenStax · University Physics II, §10.6](https://openstax.org/books/university-physics-volume-2/pages/10-6-rc-circuits) — 文中理想 RC 充电模型的推导。示例数字均为理论计算值。

</div>

<div id="en" lang="en" markdown="1">

## How to Write a Good Blog Post

**Abstract** Close your notebook. If a friend asked what you learned today, which line would you want to show them? Move that line to the top. You may already have the beginning of a post.

## 01　Find the line worth pausing over

Suppose you spent the afternoon working through RC circuits. Your notes end with this paragraph.

> Today I reviewed first-order circuits, studied the definition of a time constant, derived the capacitor charging equation and calculated the voltage at several points in time.

An accurate account of an afternoon. Yet if a friend were sitting across the table, you might reach for a pen and write down just two numbers.

**After one second the voltage reaches 63%. Why does a whole extra second get it only to 86%?**

There is a small bet to make here. If the voltage gained 63 percentage points in the first second, surely another second is enough to cover the remaining 37? Once you have a prediction, you have a reason to follow the derivation.

## 02　Give the headline and the opening different jobs

“RC Circuit Notes” makes a fine filename. Try “A capacitor reaches 63% in one second. Will it be full in two?” A reader can now tell what they should be able to answer by the end.

<aside><b>Margin note</b>Put “one second” in a headline and you owe the reader a condition. Would that number survive a change of resistor?</aside>

Here is one way to open the piece.

**Connect an uncharged capacitor to an ideal 5 V DC supply through a 10 kΩ resistor. The capacitance is 100 μF, so the RC product is exactly one second. At the end of that second the capacitor reads about 3.16 V. How much more voltage will it gain in the next one?**

The headline raises the question. The opening puts the same information in the reader’s hands that you had when you solved it.

## 03　Slow down at the difficult step

It is tempting to write “as we can see from the equation.” That is precisely where a reader might need a little company.

As the capacitor voltage rises, the voltage across the resistor falls. Less current flows. In each time constant the capacitor closes about 63.2% of **whatever gap remains**.

- In the first second the gap is 5 V. The capacitor gains about 3.16 V.
- In the next second only 1.84 V remains. It gains about 1.16 V more, reaching roughly 4.32 V.

After n time constants the remaining gap is **5 exp(−n) V**. Set n = 2 and the capacitor has reached about 86.5% of its final voltage.

<aside><b>Margin note</b>Two lines of arithmetic give each symbol in the equation a number the reader has already met.</aside>

## 04　Leave the last calculation to the reader

The draft ended with “This exercise deepened my understanding of time constants.” Cross it out. Change one detail in the example instead.

**What voltage would you read after two seconds if you replaced the resistor with a 20 kΩ one?**

Pause here. Doubling the resistance doubles the time constant. Two seconds now buy exactly one time constant, bringing us back to 3.16 V. We can finally let go of the second in the headline. What matters is how many time constants have elapsed.

Try the same test on your own post. Cover the final paragraph. Have you given the reader enough to take the last step alone?

## 05　Read the short version before you publish

Read only the headline, the first paragraph and the last. If the headline asks about the second second and the opening spends half a page on circuit history, move the history to a margin note. If the ending suddenly turns to filter design, save that paragraph for your next post.

Finally, give the draft to someone who has never seen it. Ask, “Where did you have to go back and read something twice?” The line they point to is often the best place to spend two more sentences.

## Further reading

[George Orwell · Politics and the English Language](https://www.orwellfoundation.com/the-orwell-foundation/orwell/essays-and-other-works/politics-and-the-english-language/) — Look for fluent sentences that leave no concrete picture in the reader’s mind.

[OpenStax · University Physics II, §10.6](https://openstax.org/books/university-physics-volume-2/pages/10-6-rc-circuits) — Derivation of the ideal charging model. All voltages above are calculated examples.

</div>

</div>
