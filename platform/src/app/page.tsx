import Link from "next/link";

const editions = [["Junior","JSS and SSS students","Age-appropriate learning and guided support"],["Polytechnic","Polytechnic and technical institutions","Practical learning, skills and campus life"],["University","University students","Academics, opportunities and campus services"],["College","Colleges of education and other colleges","Tools for your learning journey"],["Graduate","Graduates and alumni","Careers, mentorship and lifelong growth"]];
const foundations = [["Learn & plan","Timetables, assignments, revision and learning resources"],["Find opportunities","Scholarships, internships, competitions and grants"],["Build your future","Skills, portfolio, student work and career support"],["Live connected","Campus services, events, mobility and communities"]];

export default function Home() {
  return <main className="shell">
    <nav className="nav">
      <Link className="brand" href="/"><span className="brand-mark">C</span> Campus<span>OS</span></Link>
      <div className="nav-actions"><a className="nav-link" href="https://adekunleraymond.github.io/campusos/">Public website ↗</a><Link className="nav-link" href="/auth">Student sign in ↗</Link></div>
    </nav>
    <section className="hero">
      <div className="eyebrow"><span/> THE CAMPUSOS PLATFORM</div>
      <h1>Your student life.<br/><em>All connected.</em></h1>
      <p className="lead">One secure digital home for learning, earning, opportunities and the everyday student experience — from secondary school through graduate life.</p>
      <div className="notice"><strong>Platform foundation in progress</strong><span>This is the application workspace. Student accounts and live services will be enabled after secure backend configuration.</span></div>
      <div className="hero-actions"><Link className="primary-link" href="/auth">Explore student access →</Link></div>
    </section>
    <section className="section"><div className="section-heading"><div><div className="eyebrow">ONE PLATFORM</div><h2>Five education journeys</h2></div><p>Choose the edition that matches your current stage. The platform is designed to grow with you.</p></div>
      <div className="edition-grid">{editions.map(([name,audience,detail],i)=><article className={i===2?"edition featured":"edition"} key={name}><span className="number">0{i+1}</span><h3>CampusOS {name}</h3><p>{audience}</p><small>{detail}</small></article>)}</div>
    </section>
    <section className="section"><div className="section-heading"><div><div className="eyebrow">CONNECTED SERVICES</div><h2>Built around real student needs</h2></div><p>We will activate services in tested stages, with clear status labels and safeguards.</p></div>
      <div className="foundation-grid">{foundations.map(([title,detail])=><article key={title}><span>✦</span><h3>{title}</h3><p>{detail}</p></article>)}</div>
    </section>
    <footer><Link className="brand" href="/"><span className="brand-mark">C</span> Campus<span>OS</span></Link><span>Build carefully. Launch honestly.</span></footer>
  </main>;
}
