const departments = [
["Campus Learn","Learning resources, notes, exam preparation, AI summaries, flashcards and practice questions.","▤","In Development","Academics"],
["Campus Planner","Timetables, assignments, study schedules, task lists and reminders.","◷","In Development","Academics"],
["Campus Finance","Student budgeting, expense tracking, savings goals and financial literacy.","₦","Coming Soon","Money"],
["Campus Skills","Digital and professional skills, guided learning paths and training.","✦","Coming Soon","Growth"],
["Campus Opportunities","Scholarships, grants, internships, competitions and fellowships.","↗","Coming Soon","Growth"],
["Campus Community","Course groups, study communities, discussions and peer connection.","◎","Coming Soon","Community"],
["Campus Life","Everyday student services and useful campus information.","⌂","Coming Soon","Campus"],
["Campus AI","A personal assistant for study support, planning and student questions.","✧","Coming Soon","Academics"],
["Campus Mobility","Campus transport routes, stops, fares and trip planning.","⇄","Coming Soon","Campus"],
["Campus Connect","Nearby events, campus maps, friends and consent-based location sharing.","⌖","Coming Soon","Community"],
["Campus Earn","Student gigs, verified microtasks, freelance work and paid campus tasks.","₦","Coming Soon","Money"],
["Campus Marketplace","A place for students to buy, sell, exchange and discover student offers.","▣","Coming Soon","Campus"],
["Campus Housing","Hostel and apartment discovery with roommate matching.","⌂","Coming Soon","Campus"],
["Campus Health","Health information, wellbeing resources and nearby care services.","♡","Coming Soon","Wellbeing"],
["Campus Food","Food vendors, menus, price comparisons and ordering discovery.","♨","Coming Soon","Campus"],
["Campus Jobs","SIWES, internships, graduate jobs, CV and interview support.","▤","Coming Soon","Growth"],
["Campus Groups","Clubs, associations, societies and student organisations.","♧","Coming Soon","Community"],
["Campus Deals","Student discounts, promotions and useful offers.","％","Coming Soon","Money"],
["Campus Travel","Intercity transport information and shared travel planning.","⇢","Coming Soon","Campus"],
["Campus Records","A secure home for academic documents and student records.","▧","Coming Soon","Academics"],
["Campus Safety","Safety resources, emergency support and trusted-contact sharing.","⬡","Coming Soon","Wellbeing"],
["Campus Lost & Found","Report, search and reunite lost items within student communities.","⌕","Coming Soon","Campus"],
["Campus Tutors","Find peer tutors, request help and arrange learning sessions.","✎","Coming Soon","Academics"],
["Campus Innovation","Startup ideas, co-founders, mentors, incubators and innovation support.","◇","Coming Soon","Growth"],
["Campus Portfolio","Showcase projects, skills, certificates and work experience.","▣","Coming Soon","Growth"],
["Campus Volunteer","Discover volunteering and community-impact opportunities.","♡","Coming Soon","Community"],
["Campus News","Verified institutional announcements and important updates.","▤","Coming Soon","Campus"],
["Campus Accessibility","Accessible routes, inclusive formats and support resources.","◉","Coming Soon","Wellbeing"],
["Campus Alumni","Graduate networking, mentorship and alumni connections.","⌘","Coming Soon","Growth"],
["Campus Challenges","Competitions, learning challenges and achievement rewards.","⚑","Coming Soon","Growth"]
];
const grid=document.getElementById("departmentGrid");
const search=document.getElementById("searchInput");
const filters=document.getElementById("filters");
const count=document.getElementById("resultCount");
let activeFilter="All";
function statusClass(status){return status==="Available"?"status-available":status==="In Development"?"status-development":"status-soon"}
function render(){
 const term=search.value.trim().toLowerCase();
 const matches=departments.filter(d=>(activeFilter==="All"||d[3]===activeFilter)&&d.slice(0,2).join(" ").toLowerCase().includes(term));
 grid.innerHTML="";
 if(!matches.length){grid.innerHTML='<div class="empty-state">No departments match that search. Try another keyword.</div>'}
 matches.forEach(d=>{
  const card=document.createElement("article");card.className="department-card";card.tabIndex=0;card.setAttribute("role","button");card.setAttribute("aria-label","View "+d[0]);
  card.innerHTML='<div class="card-top"><span class="card-icon">'+d[2]+'</span><span class="status '+statusClass(d[3])+'">'+d[3]+'</span></div><h3>'+d[0]+'</h3><p>'+d[1]+'</p><span class="card-link">Explore department ↗</span>';
  const open=()=>showDepartment(d);card.addEventListener("click",open);card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open()}});
  grid.appendChild(card);
 });
 count.textContent="Showing "+matches.length+" of 30 departments";
}
function showDepartment(d){
 const dialog=document.getElementById("departmentDialog");
 document.getElementById("dialogBody").innerHTML='<span class="status '+statusClass(d[3])+'">'+d[3]+'</span><h2>'+d[0]+'</h2><p>'+d[1]+'</p><p><b>Category:</b> '+d[4]+'</p><div class="dialog-note">'+(d[3]==="Available"?"This department is listed as available in the current CampusOS preview.":d[3]==="In Development"?"This department is being designed and built. It is not yet ready for real student use.":"This department is part of the CampusOS roadmap. It is not yet available for real use. We will update its status as development progresses.")+'</div>';
 dialog.showModal();
}
search.addEventListener("input",render);
filters.addEventListener("click",e=>{const btn=e.target.closest("button[data-filter]");if(!btn)return;activeFilter=btn.dataset.filter;filters.querySelectorAll("button").forEach(b=>b.classList.toggle("selected",b===btn));render()});
document.getElementById("closeDialog").addEventListener("click",()=>document.getElementById("departmentDialog").close());
document.getElementById("departmentDialog").addEventListener("click",e=>{if(e.target.id==="departmentDialog")e.currentTarget.close()});
document.getElementById("year").textContent=new Date().getFullYear();
document.getElementById("menuButton").addEventListener("click",()=>{const nav=document.getElementById("navigation");nav.classList.toggle("open");document.getElementById("menuButton").setAttribute("aria-expanded",nav.classList.contains("open"))});
document.querySelectorAll("#navigation a").forEach(a=>a.addEventListener("click",()=>document.getElementById("navigation").classList.remove("open")));
render();