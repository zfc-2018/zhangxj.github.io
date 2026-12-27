import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));
const baseUrl = 'https://zfc-2018.github.io/zhangxj.github.io/';
const profile = JSON.parse(await readFile(path.join(root, 'data/profile.json'), 'utf8'));
const publications = JSON.parse(await readFile(path.join(root, 'data/publications.json'), 'utf8'));
const template = await readFile(path.join(root, 'index.template.html'), 'utf8');

const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const list = (items, className = '') => `<ul${className ? ` class="${className}"` : ''}>\n${items.map(item => `          <li>${item}</li>`).join('\n')}\n        </ul>`;
const entries = items => items.map(item => `<div class="entry"><div class="date">${escape(item.dates)}</div><div><p><strong>${escape(item.institution)}</strong></p>${item.details.map(detail => `<p>${escape(detail)}</p>`).join('')}</div></div>`).join('\n        ');

const renderPublication = paper => {
  if (new URL(paper.url).protocol !== 'https:') throw new Error(`Unsupported paper URL: ${paper.url}`);
  if (!paper.authors.includes(profile.name)) throw new Error(`Unrelated publication: ${paper.title}`);
  const authors = paper.authors.map(author => author === profile.name ? `<strong>${escape(author)}</strong>` : escape(author)).join(', ');
  return `<li class="publication">
            <p><a class="paper-title" href="${escape(paper.url)}">${escape(paper.title)}</a></p>
            <p class="authors">${authors}</p>
            <p class="venue"><em>${escape(paper.venue)}</em>, ${escape(paper.citation)}. <a href="${escape(paper.url)}">[${escape(paper.linkLabel)}]</a></p>
            <p class="paper-summary">${escape(paper.summary)}</p>${paper.note ? `\n            <p class="paper-note">${escape(paper.note)}</p>` : ''}
          </li>`;
};

const navGroups = [
  {
    category: 'Home',
    items: [
      { file: 'index.html', label: 'About me' },
      { file: 'files/Xiaojiang_Zhang_CV.pdf', label: 'CV (PDF)' }
    ]
  },
  {
    category: 'Research',
    items: [
      { file: 'publications.html', label: 'Publications' },
      { file: 'experiences.html', label: 'Experiences' },
      { file: 'projects.html', label: 'Projects' },
      { file: 'awards.html', label: 'Awards' }
    ]
  }
];

const renderNav = currentFile => navGroups.map(group => [
  `<div class="menu-category">${escape(group.category)}</div>`,
  ...group.items.map(item => {
    const isCurrent = item.file === currentFile;
    const currentAttr = isCurrent ? ' class="current" aria-current="page"' : '';
    return `<div class="menu-item"><a href="${escape(item.file)}"${currentAttr}>${escape(item.label)}</a></div>`;
  })
].join('\n        ')).join('\n        ');

const sections = {
  about: `<p>${escape(profile.about).replace('Professor Min Tang', '<a href="https://ins.sjtu.edu.cn/people/mtang/">Professor Min Tang</a>')}</p>`,
  research: list(profile.research.map(escape)),
  publications: publications.map(renderPublication).join('\n          '),
  employment: entries(profile.employment),
  education: entries(profile.education),
  teaching: `<p><strong>${escape(profile.university)} (CSU)</strong></p>` + list(profile.teaching.map(course => `<strong>${escape(course.course)}</strong>, ${escape(course.level.toLowerCase())}, ${escape(course.semester)} semester, ${escape(course.year)}.`), 'teaching-list'),
  grants: list(profile.grants.map(grant => `<strong>${escape(grant.title)}</strong><br><span class="small">${escape(grant.role)}${grant.dates ? '; ' + escape(grant.dates) : ''}</span>`), 'project-list'),
  awards: list(profile.awards.map(award => `<span class="date">${escape(award.year)}</span> - ${escape(award.title)}`), 'honors'),
  talks: list(profile.talks.map(escape)),
  service: list(profile.service.map(escape)),
  patents: profile.patents.map(item => `<p>${escape(item)}</p>`).join('\n        ')
};

const pages = [
  {
    file: 'index.html',
    title: 'Xiaojiang Zhang | Central South University',
    heading: 'Xiaojiang Zhang',
    description: 'Xiaojiang Zhang, School of Mathematics and Statistics, Central South University. Numerical methods for PDEs, asymptotic-preserving schemes, and kinetic equations.',
    canonical: baseUrl,
    content: `<div class="profile">
        <img class="portrait" src="images/zhang-xiaojiang.png" width="160" alt="Xiaojiang Zhang">
        <div class="profile-info">
          <p><strong>Xiaojiang Zhang, Ph.D.</strong><br>
          School of Mathematics and Statistics<br>
          Central South University<br>
          Changsha, China</p>
          <p>Email: <a href="mailto:zhang_xiaojiang@csu.edu.cn">zhang_xiaojiang@csu.edu.cn</a><br>
          [<a href="files/Xiaojiang_Zhang_CV.pdf">Curriculum Vitae</a>]
          [<a href="https://faculty.csu.edu.cn/zhangxiaojiang/zh_CN/index.htm">University Profile</a>]</p>
        </div>
      </div>

      <section id="about" aria-labelledby="about-title">
        <h2 id="about-title">About me</h2>
        ${sections.about}
        <p>I study numerical methods for partial differential equations, with particular interests in multiscale kinetic problems and asymptotic-preserving schemes. My work includes radiative transfer, radiation magnetohydrodynamics, particle methods, and proton transport.</p>
      </section>

      <section id="education" aria-labelledby="education-title">
        <h2 id="education-title">Education</h2>
        ${sections.education}
      </section>

      <section id="research" aria-labelledby="research-title">
        <h2 id="research-title">Research Interests</h2>
        ${sections.research}
      </section>`
  },
  {
    file: 'publications.html',
    title: 'Publications | Xiaojiang Zhang',
    heading: 'Publications',
    description: 'Publications, accepted papers, and patent applications by Xiaojiang Zhang (Central South University).',
    canonical: `${baseUrl}publications.html`,
    content: `<section id="publications" aria-labelledby="publications-title">
        <h2 id="publications-title">Publications and Accepted Papers</h2>
        <ol class="publication-list">
          ${sections.publications}
        </ol>
      </section>

      <section id="patents" aria-labelledby="patents-title">
        <h2 id="patents-title">Patent Application</h2>
        ${sections.patents}
      </section>`
  },
  {
    file: 'experiences.html',
    title: 'Experiences | Xiaojiang Zhang',
    heading: 'Experiences',
    description: 'Academic employment, teaching experience, invited talks, and professional service of Xiaojiang Zhang.',
    canonical: `${baseUrl}experiences.html`,
    content: `<section id="employment" aria-labelledby="employment-title">
        <h2 id="employment-title">Employment</h2>
        ${sections.employment}
      </section>

      <section id="teaching" aria-labelledby="teaching-title">
        <h2 id="teaching-title">Teaching Experience</h2>
        ${sections.teaching}
      </section>

      <section id="activities" aria-labelledby="activities-title">
        <h2 id="activities-title">Talks and Professional Service</h2>
        <h3>Selected Talks</h3>
        ${sections.talks}
        <h3>Professional Service</h3>
        ${sections.service}
      </section>`
  },
  {
    file: 'projects.html',
    title: 'Projects | Xiaojiang Zhang',
    heading: 'Projects',
    description: 'Research projects and grants led or participated in by Xiaojiang Zhang.',
    canonical: `${baseUrl}projects.html`,
    content: `<section id="projects" aria-labelledby="projects-title">
        <h2 id="projects-title">Research Projects</h2>
        ${sections.grants}
      </section>`
  },
  {
    file: 'awards.html',
    title: 'Awards | Xiaojiang Zhang',
    heading: 'Awards',
    description: 'Honors, fellowships, and scholarships received by Xiaojiang Zhang.',
    canonical: `${baseUrl}awards.html`,
    content: `<section id="honors" aria-labelledby="honors-title">
        <h2 id="honors-title">Honors and Awards</h2>
        ${sections.awards}
      </section>`
  }
];

for (const page of pages) {
  const replacements = {
    TITLE: escape(page.title),
    DESCRIPTION: escape(page.description),
    CANONICAL: escape(page.canonical),
    NAV: renderNav(page.file),
    HEADING: escape(page.heading),
    CONTENT: page.content
  };
  let output = template;
  for (const [key, value] of Object.entries(replacements)) {
    const marker = `<!-- ${key} -->`;
    if (output.split(marker).length !== 2) throw new Error(`Expected one ${key} marker in template`);
    output = output.replace(marker, () => value);
  }
  if (/[\u3400-\u9fff]/.test(output)) throw new Error(`Non-English content remains in ${page.file}`);
  await writeFile(path.join(root, page.file), output, 'utf8');
}

console.log(`Built ${pages.length} Jemdoc-style pages (${pages.map(p => p.file).join(', ')}) with ${publications.length} publications.`);
