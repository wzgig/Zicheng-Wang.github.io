export const profile = {
  name: "Your Name",
  nameEn: "Your Name",
  role: "研究者 · 创作者 · 终身学习者",
  roleEn: "Researcher · Builder · Lifelong Learner",
  location: "Chicago, IL",
  email: "hello@example.com",
  intro:
    "你好，我正在探索技术、研究与真实世界问题之间的连接。这里记录我的研究、项目、思考，以及持续学习的过程。",
  introEn:
    "I explore the intersection of technology, research, and real-world problems. This is where I share my work, projects, ideas, and ongoing learning.",
  availability: "欢迎交流与合作",
  availabilityEn: "Open to thoughtful conversations",
  initials: "YN",
  avatar: "/images/profile/avatar-placeholder.svg",
  resume: "/files/resume-placeholder.pdf",
  socials: [
    { label: "GitHub", href: "https://github.com/", handle: "@yourname" },
    { label: "LinkedIn", href: "https://www.linkedin.com/", handle: "LinkedIn" },
    { label: "Google Scholar", href: "https://scholar.google.com/", handle: "Scholar" },
    { label: "Email", href: "mailto:hello@example.com", handle: "hello@example.com" },
  ],
};

export const focusAreas = [
  { number: "01", title: "研究与探索", titleEn: "Research & Discovery", text: "提出问题、构建方法，并把洞察转化为有价值的成果。", textEn: "Asking better questions and turning insight into useful outcomes." },
  { number: "02", title: "产品与项目", titleEn: "Products & Projects", text: "用系统思维和技术能力解决具体问题。", textEn: "Applying systems thinking and technology to meaningful problems." },
  { number: "03", title: "写作与分享", titleEn: "Writing & Sharing", text: "通过写作整理知识，分享实践中的经验与思考。", textEn: "Making knowledge useful through writing and sharing." },
];

export const experiences = [
  { period: "2024 — 至今", periodEn: "2024 — Present", role: "研究 / 工作职位", roleEn: "Research / Professional Role", org: "机构或公司名称", orgEn: "Organization Name", detail: "在这里补充职责、研究主题与代表性成果。", detailEn: "Add responsibilities, research themes, and selected outcomes here." },
  { period: "2021 — 2024", periodEn: "2021 — 2024", role: "学习 / 工作经历", roleEn: "Study / Professional Experience", org: "学校或机构名称", orgEn: "University or Organization", detail: "在这里补充经历与重要项目。", detailEn: "Add your experience and notable projects here." },
];

export const education = [
  { period: "2020 — 2024", degree: "学位 / 专业", degreeEn: "Degree / Major", school: "大学名称", schoolEn: "University Name", note: "研究方向或补充说明", noteEn: "Research focus or additional details" },
];

export const skills = [
  { group: "研究方法", groupEn: "Research", items: ["文献综述", "定量分析", "实验设计"] },
  { group: "技术工具", groupEn: "Technology", items: ["Python", "数据可视化", "Git"] },
  { group: "沟通协作", groupEn: "Communication", items: ["技术写作", "项目管理", "跨团队协作"] },
];
