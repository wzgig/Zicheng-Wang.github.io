export const site = {
  title: "Personal Digital Hub",
  description: "A personal hub for research, projects, writing, and ideas.",
  url: "https://wzgig.github.io/Zicheng-Wang.github.io/",
  defaultLanguage: "zh",
};

export const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export const sitePath = (path: string) =>
  path.startsWith("/") && !path.startsWith("//") ? basePath + path : path;

export const nav: Record<"zh" | "en", [string, string][]> = {
  zh: [
    ["关于", "/about/"], ["研究", "/research/"], ["项目", "/projects/"],
    ["经历", "/experience/"], ["博客", "/blog/"], ["资源", "/resources/"],
  ],
  en: [
    ["About", "/en/about/"], ["Research", "/en/research/"], ["Projects", "/en/projects/"],
    ["Experience", "/en/experience/"], ["Journal", "/en/blog/"], ["Resources", "/en/resources/"],
  ],
};

export const sectionCopy = {
  about: {
    zh: { eyebrow: "ABOUT", title: "关于我", lead: "持续学习，认真创造，并保持好奇。", body: "这里放置一段更完整的个人介绍。可以讲述你的背景、关注的问题、工作方式，以及你希望通过这个网站分享什么。", items: ["个人简介", "教育背景", "专业技能", "简历下载"] },
    en: { eyebrow: "ABOUT", title: "A little about me", lead: "Stay curious. Keep learning. Make things that matter.", body: "Use this space for a fuller biography: your background, the questions you care about, how you work, and what visitors can discover here.", items: ["Biography", "Education", "Skills", "Download CV"] },
  },
  research: {
    zh: { eyebrow: "RESEARCH", title: "研究与探索", lead: "从问题出发，以严谨的方法寻找答案。", body: "介绍你的研究兴趣、研究方法与长期关注的议题。论文与研究项目可以在此集中展示。", items: ["研究方向", "学术发表", "研究项目", "学术交流"] },
    en: { eyebrow: "RESEARCH", title: "Questions worth exploring", lead: "Start with a question. Follow the evidence.", body: "Introduce your research interests, methods, and long-term questions. Publications and research projects are collected here.", items: ["Research interests", "Publications", "Research projects", "Talks & presentations"] },
  },
  experience: {
    zh: { eyebrow: "EXPERIENCE", title: "经历与成长", lead: "每一段经历，都是下一段探索的起点。", body: "按照时间顺序记录教育、工作、实习与重要里程碑。请替换下方示例内容。", items: ["教育经历", "工作经历", "重要里程碑"] },
    en: { eyebrow: "EXPERIENCE", title: "The path so far", lead: "Every chapter becomes a foundation for the next.", body: "Use this timeline for education, work, internships, and milestones. Replace the sample entries with your own.", items: ["Education", "Professional experience", "Milestones"] },
  },
  contact: {
    zh: { eyebrow: "CONTACT", title: "保持联系", lead: "如果你有有趣的问题、想法或合作机会，欢迎联系我。", body: "你可以通过电子邮件或社交平台找到我。", items: ["Email", "GitHub", "LinkedIn", "Google Scholar"] },
    en: { eyebrow: "CONTACT", title: "Let's connect", lead: "Have a thoughtful question, an idea, or a collaboration in mind?", body: "The best way to reach me is by email. You can also find me on the platforms below.", items: ["Email", "GitHub", "LinkedIn", "Google Scholar"] },
  },
};
