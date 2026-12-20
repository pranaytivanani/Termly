import { useState } from 'react';
import { useApp } from '../store.jsx';
import { TEACHERS, STUDENTS, attPct, gaps, approvedCount, uid } from '../data.js';
import { I, B, Btn, IconBtn, Chip, SW, Stat, Card, PageHead, Tabs, Drawer, Note, Row, Av, initials } from '../ui.jsx';
import { SimplePage } from './common.jsx';

const color = (n) => ({ 'Priya Rao': '#14936A', 'Arjun Mehta': '#14936A', 'Lina George': '#14936A', 'Omar Siddiqui': '#14936A', 'Farah Khan': '#14936A', 'Kavya Iyer': '#14936A' }[n] || '#64706B');

/* ---------- shared drawers ---------- */
function ImportDrawer({ onClose }) {
  const { up, toast, log } = useApp();
  return (
    <Drawer title="Import students" sub="students-term2.csv · checked before anything is added" onClose={onClose}
      foot={<><div className="sp" /><Btn onClick={onClose}>Cancel</Btn><Btn k="p" icon="upload" onClick={() => { up((s) => log(s, 'admin', 'Anita imported 312 students', 'CSV import · just now')); toast('312 students imported · 2 rows need fixing'); onClose(); }}>Import 312 students</Btn></>}>
      <div className="grid g3"><Stat label="Rows found" value="314" /><Stat label="Ready" value="312" badge="No problems" k="ok" /><Stat label="Need fixing" value="2" badge="Not imported yet" k="warn" /></div>
      <Card title="Rows that need fixing" flush>
        <Row><div style={{ flex: 1 }}><div className="strong">Row 118 · Kabir Singh</div><div className="small muted">10B</div></div><B k="warn">No guardian email</B></Row>
        <Row><div style={{ flex: 1 }}><div className="strong">Row 241 · Aarav Kumar</div><div className="small muted">10C</div></div><B k="warn">Possible duplicate</B></Row>
      </Card>
      <Note>We check every row matches a class, has a guardian contact and isn’t a duplicate.</Note>
    </Drawer>
  );
}
function AddStudentDrawer({ onClose }) {
  const { up, toast, log } = useApp();
  const [f, setF] = useState({ name: '', cls: '10B', guardian: '', email: '' });
  return (
    <Drawer title="Add student" sub="New student record · Term 2" onClose={onClose}
      foot={<><div className="sp" /><Btn onClick={onClose}>Cancel</Btn><Btn k="p" icon="check" disabled={!f.name.trim()} onClick={() => { up((s) => { s.extraStudents.push([f.name, f.cls, 100, f.guardian ? f.guardian + ' · guardian' : '']); log(s, 'admin', `Anita added ${f.name} to ${f.cls}`, 'Student records · just now'); }); toast(`${f.name} added to ${f.cls}${f.email ? ' · guardian invited' : ''}`); onClose(); }}>Save student</Btn></>}>
      <label className="f">Full name<input className="inp" id="as-name" placeholder="e.g. Ishaan Verma" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label className="f">Class<select className="inp" value={f.cls} onChange={(e) => setF({ ...f, cls: e.target.value })}>{['9A', '10A', '10B', '10C', '10D', '10E', '11C'].map((c) => <option key={c}>{c}</option>)}</select></label>
      <label className="f">Guardian name<input className="inp" id="as-guardian" placeholder="e.g. Pooja Verma" value={f.guardian} onChange={(e) => setF({ ...f, guardian: e.target.value })} /></label>
      <label className="f">Guardian email<input className="inp" id="as-email" type="email" placeholder="name@example.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <Note>After you save, the guardian gets an invite code and the student appears on every teacher’s class list.</Note>
    </Drawer>
  );
}

/* ---------- Dashboard ---------- */
export function AdminDashboard() {
  const { S, go } = useApp();
  const [drawer, setDrawer] = useState(null);
  const g = gaps(S);
  const appr = approvedCount(S);
  const missing = S.res.filter((r) => ['notsub', 'missing'].includes(r.st)).length;
  const setup = [
    ['Term dates & Results Day', true], ['Classes & subjects', true], ['Teachers assigned', !g.length, g.length + ' gaps', 'Assign', () => go('admin', 'classes')], ['Rosters imported', true],
    ['School rules set', true], ['Grading scale', true], ['Parent invites · 92% joined', false, '', 'Resend 48', null], ['Term results', !missing, missing + ' classes missing', 'Remind', () => go('admin', 'results')],
  ];
  const done = setup.filter((x) => x[1]).length;
  const years = [['Year 7', 95], ['Year 8', 93], ['Year 9', 92], ['Year 10', 89], ['Year 11', 91]];
  const fixes = [
    ...g.map((x) => ['book', `${x.form} has no ${x.s} teacher`, 'Students can’t get work in this subject', () => go('admin', 'classes')]),
    ['users', '4 students have no guardian', 'Parents can’t be invited yet', () => go('admin', 'guardians')],
    ['user', '1 possible duplicate record', 'Aarav Kumar · 10B and 10C', () => go('admin', 'students')],
  ];
  return (
    <>
      <PageHead title="Good morning, Anita" sub="Term 2 · Week 3 · 612 students · 38 staff">
        <IconBtn icon="bell" label="Notifications" /><Btn icon="upload" onClick={() => setDrawer('import')}>Import CSV</Btn><Btn k="p" icon="plus" onClick={() => setDrawer('add')}>Add student</Btn>
      </PageHead>
      <div className="grid g4">
        <Stat label="Students" icon="user" value={612 + S.extraStudents.length} badge="+4 joined this week" k="ok" />
        <Stat label="Average attendance" icon="checkbox" value="92.4%" badge="Up 0.6 vs last week" k="ok" />
        <Stat label="Below 85%" icon="alert" value="23" badge="Not eligible for finals yet" k="bad" />
        <Stat label="Results Day" icon="cal" value={S.published ? 'Today' : '8 days'} badge={`Fri 30 Jan · ${appr}/16 approved`} k="acc" />
      </div>
      <div className="split">
        <div className="col">
          <Card title="Term setup" count={`${done} of 8 done`} countK="g">
            <div className="bar" style={{ marginBottom: 16 }}><i style={{ width: (done / 8) * 100 + '%' }} /></div>
            <div className="grid g2" style={{ gap: 10 }}>
              {setup.map(([t, ok, sub, act, fn]) => (
                <div key={t} className="crit" style={{ background: ok ? 'var(--bg)' : 'var(--accs)', minHeight: 48 }}>
                  {ok ? <span className="av" style={{ width: 20, height: 20, background: 'var(--g)' }}><I n="check" s={12} c="#fff" w={3} /></span> : <span style={{ width: 20, height: 20, borderRadius: '50%', border: '1.5px solid var(--warn)', flex: 'none' }} />}
                  <span style={{ flex: 1 }}>{t}{!ok && sub ? ' · ' + sub : ''}</span>
                  {!ok && act && <button className="link" onClick={fn || undefined}>{act}</button>}
                </div>
              ))}
            </div>
          </Card>
          <Card title="Attendance by year" right={<span className="small muted">This term</span>}>
            <div style={{ position: 'relative', height: 200, display: 'flex', alignItems: 'flex-end', gap: '6%', padding: '0 4% 28px 60px' }}>
              <div style={{ position: 'absolute', left: 60, right: 0, bottom: 28 + ((85 - 70) / 30) * 172, borderTop: '1.5px solid var(--bad)' }}><span className="small" style={{ position: 'absolute', left: -58, top: -10, color: 'var(--bad)' }}>85% rule</span></div>
              {years.map(([y, v]) => (
                <div key={y} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                  <div style={{ width: '100%', maxWidth: 64, height: ((v - 70) / 30) * 172, background: v < 90 ? 'var(--acc)' : 'var(--g)', borderRadius: '8px 8px 0 0' }} />
                  <div className="small muted" style={{ position: 'absolute', bottom: 4 }}>{y} · {v}%</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
        <div className="col">
          <Card title="Data to fix" flush count={fixes.length}>
            {fixes.map(([ic, t, s, fn], i) => (
              <Row key={i}><span className="av" style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--accs)', color: 'var(--warn)' }}><I n={ic} s={16} /></span><div style={{ flex: 1 }}><div className="strong">{t}</div><div className="small muted">{s}</div></div><Btn s onClick={fn}>Fix</Btn></Row>
            ))}
          </Card>
          <Card title="Recent activity" flush>
            {S.activity.slice(0, 4).map((a, i) => <Row key={i}><Av who={a.who} s={30} /><div style={{ flex: 1 }}><div className="strong">{a.text}</div><div className="small muted">{a.sub}</div></div></Row>)}
          </Card>
        </div>
      </div>
      {drawer === 'import' && <ImportDrawer onClose={() => setDrawer(null)} />}
      {drawer === 'add' && <AddStudentDrawer onClose={() => setDrawer(null)} />}
    </>
  );
}

/* ---------- Classes & subjects ---------- */
export function AdminClasses() {
  const { S, up, toast, notify, log } = useApp();
  const [tab, setTab] = useState('classes');
  const [yr, setYr] = useState('All years');
  const [sel, setSel] = useState('10B');
  const [drawer, setDrawer] = useState(null);
  const [edit, setEdit] = useState(null);
  const g = gaps(S);
  const forms = S.forms.filter((f) => yr === 'All years' || 'Year ' + f.year === yr);
  const cur = S.forms.find((f) => f.id === sel) || S.forms[0];
  const subjects = [...new Set(S.forms.flatMap((f) => f.subs.map((x) => x.s)))];
  const assign = (formId, subj, t) => {
    up((s) => {
      const f = s.forms.find((x) => x.id === formId);
      f.subs.find((x) => x.s === subj).t = t || null;
      if (t === 'Priya Rao') notify(s, { to: 'teacher', title: `You’ve been given ${formId} ${subj}`, body: 'It’s on your class list from your next sign-in.', go: ['teacher', s.signedIn ? 'today' : 'signin'] });
      if (t) log(s, 'admin', `Anita assigned ${t} to ${formId} ${subj}`, 'Classes & subjects · just now');
      if (!s.forms.some((x) => x.subs.some((y) => !y.t))) s.notifs.filter((n) => n.to === 'admin').forEach((n) => { n.read = true; });
    });
    if (t) toast(`${t} now teaches ${formId} ${subj} · they’ve been notified`);
  };
  return (
    <>
      <PageHead title="Classes & subjects" sub={`Term 2 · ${S.forms.length} classes · ${subjects.length} subjects · 38 teachers`}>
        <Btn icon="upload" onClick={() => setDrawer('timetable')}>Import timetable</Btn><Btn k="p" icon="plus" onClick={() => setDrawer('new')}>New class</Btn>
      </PageHead>
      <Tabs value={tab} onChange={setTab} items={[['classes', `Classes · ${S.forms.length}`], ['subjects', `Subjects · ${subjects.length}`], ['teachers', 'Teacher assignments']]} />
      {g.length > 0 && (
        <Note k="w" action={<Btn s onClick={() => { setTab('classes'); setYr('All years'); setSel(g[0].form); }}>Fix now</Btn>}>
          <b>{g.length} gap{g.length > 1 ? 's' : ''} before the term can run smoothly:</b> {g.map((x) => `${x.form} has no ${x.s} teacher`).join(', ')}.
        </Note>
      )}
      {tab === 'classes' && (
        <div className="split wide-r">
          <Card flush>
            <div className="row g8 wrap" style={{ padding: '14px 16px' }}>{['All years', 'Year 9', 'Year 10', 'Year 11'].map((y) => <Chip key={y} check={false} on={yr === y} onClick={() => setYr(y)}><span className={yr === y ? '' : ''}>{y}</span></Chip>)}</div>
            <div className="tscroll"><table>
              <thead><tr><th>Class</th><th>Form tutor</th><th>Students</th><th>Subjects staffed</th><th>Status</th></tr></thead>
              <tbody>{forms.map((f) => {
                const staffed = f.subs.filter((x) => x.t).length, gap = f.subs.length - staffed;
                return (
                  <tr key={f.id} className={'click' + (f.id === cur.id ? ' sel' : '')} onClick={() => setSel(f.id)}>
                    <td><div className="strong">{f.id}</div><div className="small muted">{f.room}</div></td>
                    <td><span className="row g8"><Av s={26} ini={initials(f.tutor)} color={color(f.tutor)} />{f.tutor}</span></td>
                    <td>{f.n}</td>
                    <td><span className="row g6">{f.subs.map((x, i) => <i key={i} style={{ width: 10, height: 10, borderRadius: 2, background: x.t ? 'var(--g)' : 'var(--acc)', display: 'inline-block' }} />)}<span className="small muted">{staffed}/{f.subs.length}</span></span></td>
                    <td>{gap ? <B k="warn">{gap} subject{gap > 1 ? 's' : ''} unstaffed</B> : <B k="ok">Ready</B>}</td>
                  </tr>
                );
              })}</tbody>
            </table></div>
          </Card>
          <Card>
            <div className="row" style={{ alignItems: 'flex-start' }}><div style={{ flex: 1 }}><h2>Class {cur.id}</h2><div className="small muted">Year {cur.year} · {cur.room} · {cur.n} students</div></div></div>
            <div className="crit" style={{ margin: '16px 0', background: 'var(--bg)' }}><Av s={30} ini={initials(cur.tutor)} color={color(cur.tutor)} /><div><div className="strong">{cur.tutor}</div><div className="small muted">Form tutor · takes the register</div></div></div>
            <div className="ov" style={{ marginBottom: 6 }}>Subjects & teachers</div>
            {cur.subs.map((x) => (
              <div key={x.s} className="row" style={{ padding: '9px 0', borderTop: '1px solid var(--line)', gap: 10 }}>
                <span style={{ flex: 1 }} className={x.t ? '' : 'strong'}>{x.s}</span>
                {x.t ? <span className="row g8"><Av s={22} ini={initials(x.t)} color={color(x.t)} /><span className="small">{x.t}</span></span>
                  : <select className="inp" aria-label={`Teacher for ${cur.id} ${x.s}`} style={{ height: 34, width: 170, fontSize: 13, background: 'var(--accs)', borderColor: '#E3B35A' }} value="" onChange={(e) => assign(cur.id, x.s, e.target.value)}><option value="">Assign teacher…</option>{TEACHERS.map((t) => <option key={t} value={t}>{t}</option>)}</select>}
                <span className="small muted" style={{ width: 52, textAlign: 'right' }}>{x.w} / week</span>
              </div>
            ))}
            <Note icon="bell">Changes here update each teacher’s classes and notify them automatically.</Note>
            <div className="grid g2" style={{ marginTop: 14 }}><Btn onClick={() => setEdit(clone2(cur))}>Edit class</Btn><Btn k="p" icon="plus" onClick={() => setEdit(clone2(cur))}>Assign teacher</Btn></div>
          </Card>
        </div>
      )}
      {tab === 'subjects' && (
        <Card flush><div className="tscroll"><table><thead><tr><th>Subject</th><th>Classes</th><th>Teachers</th><th>Status</th></tr></thead><tbody>
          {subjects.map((sub) => { const rows = S.forms.flatMap((f) => f.subs.filter((x) => x.s === sub).map((x) => ({ f: f.id, t: x.t }))); const un = rows.filter((r) => !r.t); return (
            <tr key={sub}><td className="strong">{sub}</td><td>{rows.map((r) => r.f).join(', ')}</td><td>{[...new Set(rows.map((r) => r.t).filter(Boolean))].join(', ')}</td><td>{un.length ? <B k="warn">{un.map((r) => r.f).join(', ')} unstaffed</B> : <B k="ok">Fully staffed</B>}</td></tr>); })}
        </tbody></table></div></Card>
      )}
      {tab === 'teachers' && (
        <Card flush><div className="tscroll"><table><thead><tr><th>Teacher</th><th>Classes</th><th>Periods / week</th><th>Status</th></tr></thead><tbody>
          {TEACHERS.map((t) => { const cls = S.forms.flatMap((f) => f.subs.filter((x) => x.t === t).map((x) => ({ l: `${f.id} ${x.s}`, w: x.w }))); return (
            <tr key={t}><td><span className="row g8"><Av s={26} ini={initials(t)} color={color(t)} /><b>{t}</b></span></td><td className="small">{cls.map((c) => c.l).join(', ') || '—'}</td><td>{cls.reduce((a, c) => a + c.w, 0)}</td><td>{cls.length ? <B k="ok">{cls.length} classes</B> : <B k="warn">No classes</B>}</td></tr>); })}
        </tbody></table></div></Card>
      )}
      {edit && (
        <Drawer title={`Edit class ${edit.id}`} sub="Changes apply from the next lesson" onClose={() => setEdit(null)}
          foot={<><div className="sp" /><Btn onClick={() => setEdit(null)}>Cancel</Btn><Btn k="p" icon="check" onClick={() => { const before = S.forms.find((f) => f.id === edit.id); up((s) => { const i = s.forms.findIndex((f) => f.id === edit.id); s.forms[i] = edit; }); edit.subs.forEach((x, i) => { if (x.t && x.t !== before.subs[i].t) assign(edit.id, x.s, x.t); }); toast(`Class ${edit.id} saved`); setEdit(null); }}>Save class</Btn></>}>
          <div className="grid g2"><label className="f">Room<input className="inp" id="ec-room" value={edit.room} onChange={(e) => setEdit({ ...edit, room: e.target.value })} /></label><label className="f">Form tutor<select className="inp" value={edit.tutor} onChange={(e) => setEdit({ ...edit, tutor: e.target.value })}>{TEACHERS.map((t) => <option key={t}>{t}</option>)}</select></label></div>
          <div className="ov">Subject teachers</div>
          {edit.subs.map((x, i) => (
            <label key={x.s} className="f" style={{ fontWeight: 500 }}>{x.s}<select className="inp" value={x.t || ''} onChange={(e) => { const subs = edit.subs.map((y, j) => (j === i ? { ...y, t: e.target.value || null } : y)); setEdit({ ...edit, subs }); }}><option value="">Unassigned</option>{TEACHERS.map((t) => <option key={t} value={t}>{t}</option>)}</select></label>
          ))}
        </Drawer>
      )}
      {drawer === 'timetable' && (
        <Drawer title="Import timetable" sub="timetable-term2.xlsx · 42 lessons" onClose={() => setDrawer(null)} foot={<><div className="sp" /><Btn onClick={() => setDrawer(null)}>Cancel</Btn><Btn k="p" icon="upload" onClick={() => { toast('40 lessons imported · 2 need a teacher'); setDrawer(null); }}>Import 40 lessons</Btn></>}>
          <div className="grid g3"><Stat label="Lessons" value="42" /><Stat label="Matched" value="40" badge="Class & teacher" k="ok" /><Stat label="Need a teacher" value={g.length} badge="See the gaps" k="warn" /></div>
          <Note>Lessons without a teacher show up as gaps on this page, so nothing is missed.</Note>
        </Drawer>
      )}
      {drawer === 'new' && <NewClassDrawer onClose={() => setDrawer(null)} onMade={(id) => { setSel(id); setTab('classes'); setYr('All years'); }} />}
    </>
  );
}
const clone2 = (o) => JSON.parse(JSON.stringify(o));
function NewClassDrawer({ onClose, onMade }) {
  const { up, toast } = useApp();
  const [f, setF] = useState({ id: '10F', year: 10, room: 'Room 120', tutor: 'Sneha Pillai', n: 0 });
  return (
    <Drawer title="New class" sub="Teachers see it as soon as you assign them" onClose={onClose}
      foot={<><div className="sp" /><Btn onClick={onClose}>Cancel</Btn><Btn k="p" icon="check" disabled={!f.id.trim()} onClick={() => { up((s) => { s.forms.push({ ...f, year: Number(f.year), subs: ['Mathematics', 'English', 'Physics', 'Chemistry', 'History', 'Hindi'].map((x) => ({ s: x, t: null, w: 4 })) }); }); toast(`Class ${f.id} created · assign its teachers`); onMade(f.id); onClose(); }}>Create class</Btn></>}>
      <div className="grid g2"><label className="f">Class name<input className="inp" id="nc-id" value={f.id} onChange={(e) => setF({ ...f, id: e.target.value })} /></label><label className="f">Year<select className="inp" value={f.year} onChange={(e) => setF({ ...f, year: e.target.value })}>{[7, 8, 9, 10, 11].map((y) => <option key={y} value={y}>Year {y}</option>)}</select></label></div>
      <div className="grid g2"><label className="f">Room<input className="inp" id="nc-room" value={f.room} onChange={(e) => setF({ ...f, room: e.target.value })} /></label><label className="f">Form tutor<select className="inp" value={f.tutor} onChange={(e) => setF({ ...f, tutor: e.target.value })}>{TEACHERS.map((t) => <option key={t}>{t}</option>)}</select></label></div>
      <Note>The class starts with the six core subjects, all unassigned. They show as gaps until you assign teachers.</Note>
    </Drawer>
  );
}

/* ---------- Students ---------- */
export function AdminStudents() {
  const { S, toast } = useApp();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const [drawer, setDrawer] = useState(null);
  const [msg, setMsg] = useState('');
  const all = [...STUDENTS, ...S.extraStudents].map((x, i) => ({ i, n: x[0], c: x[1], a: x[2] == null ? attPct(S) : x[2], g: x[3] }));
  const list = all.filter((x) => (x.n + x.c + x.g).toLowerCase().includes(q.toLowerCase()));
  const cur = all[sel] || all[0];
  const low = (a) => a < S.rules.minAtt;
  return (
    <>
      <PageHead title="Students" sub={`${612 + S.extraStudents.length} students · rules built in: attendance, guardians and duplicates are checked for you`}>
        <Btn icon="upload" onClick={() => setDrawer('import')}>Import CSV</Btn><Btn k="p" icon="plus" onClick={() => setDrawer('add')}>Add student</Btn>
      </PageHead>
      <div className="split wide-r">
        <Card flush>
          <div style={{ padding: 14, position: 'relative' }}><span style={{ position: 'absolute', left: 26, top: 26 }}><I n="search" c="var(--i4)" /></span><input className="inp" id="st-search" style={{ paddingLeft: 38 }} placeholder="Search by name, class or guardian" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <div className="tscroll"><table><thead><tr><th>Student</th><th>Class</th><th>Attendance</th><th>Guardian</th></tr></thead><tbody>
            {list.map((x) => (
              <tr key={x.i} className={'click' + (x.i === cur.i ? ' sel' : '')} onClick={() => setSel(x.i)}>
                <td><span className="row g8"><Av s={28} ini={initials(x.n)} color="#2B5FD9" /><b>{x.n}</b>{x.i === 9 && <B k="info">Possible duplicate</B>}</span></td><td>{x.c}</td>
                <td>{low(x.a) ? <B k="bad">{x.a}% · not eligible</B> : <span>{x.a}%</span>}</td>
                <td>{x.g ? x.g.split(' · ')[0] : <B k="bad">No guardian</B>}</td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan="4" className="muted">No students match “{q}”.</td></tr>}
          </tbody></table></div>
        </Card>
        <Card>
          <div className="row"><Av s={48} ini={initials(cur.n)} color="#2B5FD9" /><div style={{ flex: 1 }}><h2>{cur.n}</h2><div className="small muted">{cur.c} · Greenfield Secondary</div></div></div>
          <div className="grid g2" style={{ margin: '16px 0' }}>
            <div className="crit" style={{ flexDirection: 'column', alignItems: 'flex-start', background: low(cur.a) ? 'var(--bads)' : 'var(--gs)' }}><span className="small muted">Attendance</span><b style={{ fontSize: 20 }}>{cur.a}%</b><span className="small">{low(cur.a) ? `Below ${S.rules.minAtt}% · can’t sit finals yet` : 'Can sit finals'}</span></div>
            <div className="crit" style={{ flexDirection: 'column', alignItems: 'flex-start', background: cur.g ? 'var(--bg)' : 'var(--bads)' }}><span className="small muted">Guardian</span><b style={{ fontSize: 14 }}>{cur.g || 'Missing'}</b><span className="small">{cur.g ? 'Joined Termly' : 'Can’t see results'}</span></div>
          </div>
          <div className="grid g2"><Btn icon="msg" disabled={!cur.g} onClick={() => { setMsg(`Hi ${cur.g ? cur.g.split(' ')[0] : ''}, ${cur.n.split(' ')[0]}’s attendance is ${cur.a}%. The school needs ${S.rules.minAtt}% to sit final exams. Could you explain recent absences in Termly?`); setDrawer('msg'); }}>Message guardian</Btn><Btn k="p" icon="user" onClick={() => setDrawer('profile')}>Open profile</Btn></div>
        </Card>
      </div>
      {drawer === 'import' && <ImportDrawer onClose={() => setDrawer(null)} />}
      {drawer === 'add' && <AddStudentDrawer onClose={() => setDrawer(null)} />}
      {drawer === 'msg' && (
        <Drawer title="Message guardian" sub={`${cur.g} · about ${cur.n}`} onClose={() => setDrawer(null)} foot={<><span className="small muted" style={{ flex: 1 }}>Sent in Termly and by email</span><Btn onClick={() => setDrawer(null)}>Save draft</Btn><Btn k="p" icon="msg" disabled={!msg.trim()} onClick={() => { toast(`Message sent to ${cur.g.split(' · ')[0]}`); setDrawer(null); }}>Send message</Btn></>}>
          <div className="row g8 wrap">{['Attendance below 85%', 'Absence needs a reason', 'General message'].map((t, i) => <Chip key={t} on={i === 0}>{t}</Chip>)}</div>
          <label className="f">Message<textarea className="inp" id="mg-text" style={{ minHeight: 150 }} value={msg} onChange={(e) => setMsg(e.target.value)} /></label>
          <Note>Facts are filled in from the record, so the message is personal and accurate.</Note>
        </Drawer>
      )}
      {drawer === 'profile' && (
        <Drawer title={cur.n} sub={`${cur.c} · student profile`} onClose={() => setDrawer(null)} width={560}>
          <div className="grid g2"><Stat label="Attendance" value={cur.a + '%'} badge={low(cur.a) ? 'Not eligible yet' : 'Can sit finals'} k={low(cur.a) ? 'bad' : 'ok'} /><Stat label="Term 1 result" value="B · 66%" badge="6 subjects" /></div>
          <Card title="Details" flush>{[['Student ID', 'GF-' + cur.c + '-014'], ['Form tutor', 'Priya Rao'], ['Guardian', cur.g || 'Missing'], ['Subjects', 'Maths, English, Physics, Chemistry, History, Hindi']].map(([k, v]) => <Row key={k}><span className="muted" style={{ width: 110 }}>{k}</span><b style={{ flex: 1 }}>{v}</b></Row>)}</Card>
        </Drawer>
      )}
    </>
  );
}

/* ---------- Term & rules ---------- */
export function AdminRules() {
  const { S, up, toast, log } = useApp();
  const [r, setR] = useState(S.rules);
  return (
    <>
      <PageHead title="Term & rules" sub="Set once here, used by every screen: teachers, students, parents and the principal all follow these">
        <Btn icon="eye" onClick={() => toast(`A student sees: ${r.minAtt}% to sit finals · −${r.penalty}% a day late`)}>Preview as student</Btn>
        <Btn k="p" icon="check" onClick={() => { up((s) => { s.rules = { ...r, minAtt: Number(r.minAtt) || 0, penalty: Number(r.penalty) || 0, maxLate: Number(r.maxLate) || 0 }; log(s, 'admin', 'Anita updated the school rules', 'Term & rules · just now'); }); toast('Rules saved · the whole system now uses them'); }}>Save changes</Btn>
      </PageHead>
      <div className="grid g3">
        <Card title="Exam eligibility"><div className="col" style={{ gap: 12 }}><label className="f">Minimum attendance to sit finals (%)<input className="inp" id="r-att" type="number" min="0" max="100" value={r.minAtt} onChange={(e) => setR({ ...r, minAtt: e.target.value })} /></label><div className="small muted">Aarav is at {attPct(S)}%. Change this and his eligibility updates for him, his parent and the principal.</div></div></Card>
        <Card title="Late work"><div className="col" style={{ gap: 12 }}><label className="f">Penalty per day late (%)<input className="inp" id="r-pen" type="number" min="0" max="100" value={r.penalty} onChange={(e) => setR({ ...r, penalty: e.target.value })} /></label><label className="f">Closes after (days late)<input className="inp" id="r-max" type="number" min="0" max="14" value={r.maxLate} onChange={(e) => setR({ ...r, maxLate: e.target.value })} /></label></div></Card>
        <Card title="Results"><div className="col" style={{ gap: 14 }}>{[['autoPublish', 'Publish automatically on Results Day'], ['changeNeedsPrincipal', 'A changed mark needs the principal'], ['notifyParents', 'Notify parents when marks are released']].map(([k, l]) => <div key={k} className="row"><span style={{ flex: 1 }} className="strong">{l}</span><SW label={l} on={r[k]} onClick={() => setR({ ...r, [k]: !r[k] })} /></div>)}<div className="small muted">Results Day: Friday 30 January, 08:00.</div></div></Card>
      </div>
      <Card title="Term dates" flush>{[['Term 2', '5 January – 6 March 2027'], ['Results Day', 'Friday 30 January, 08:00'], ['Query window', '7 days after Results Day'], ['Final exams', '9 – 13 March 2027']].map(([k, v]) => <Row key={k}><span className="muted" style={{ width: 140 }}>{k}</span><b>{v}</b></Row>)}</Card>
    </>
  );
}

/* ---------- supporting sections ---------- */
export function AdminTeachers() {
  const { S, go } = useApp();
  return <SimplePage title="Teachers" sub="38 staff · Term 2 · 2026–27" actions={<Btn k="p" icon="plus">Invite teacher</Btn>}
    stats={[['Teachers', '38'], ['Without classes', String(TEACHERS.filter((t) => !S.forms.some((f) => f.subs.some((x) => x.t === t))).length), 'Assign in Classes', 'warn'], ['Invited, not joined', '3', 'Reminder sent Mon', 'info']]}
    table={{ title: 'All teachers', cols: ['Teacher', 'Classes', 'Status'], rows: TEACHERS.map((t) => { const c = S.forms.flatMap((f) => f.subs.filter((x) => x.t === t).map((x) => f.id + ' ' + x.s)); return [t, c.join(', ') || '—', c.length ? 'ok::Active' : 'warn::No classes']; }), onRow: () => go('admin', 'classes') }} />;
}
export function AdminGuardians() {
  return <SimplePage title="Parents & guardians" sub="Every student needs at least one linked guardian" actions={<Btn k="p" icon="msg">Send invites</Btn>}
    stats={[['Guardians linked', '574'], ['Joined Termly', '92%', 'Up 6% this term', 'ok'], ['Students without a guardian', '4', 'Can’t get results', 'bad']]}
    table={{ title: 'Guardians', cols: ['Student', 'Guardian', 'Status'], rows: STUDENTS.slice(0, 9).map((x) => [x[0] + ' · ' + x[1], x[3] || '—', x[3] ? 'ok::Joined' : 'bad::Missing']) }} />;
}
export function AdminAttendance() {
  return <SimplePage title="Attendance" sub="Whole school · Thursday 22 January"
    stats={[['Today', '94.1%', '36 absent', 'ok'], ['Unexplained absences', '9', 'Parents asked', 'warn'], ['Below 85%', '23', 'Most in Year 10', 'bad']]}
    table={{ title: 'By year group', cols: ['Year', 'Attendance', 'Below 85%', 'Unexplained'], rows: [['Year 7', '95%', '3', '1'], ['Year 8', '93%', '4', '2'], ['Year 9', '92%', '3', '1'], ['Year 10', '89%', 'bad::11', '4'], ['Year 11', '91%', '2', '1']] }} />;
}
export function AdminResults() {
  const { S } = useApp();
  const st = { ready: 'info::With principal', approved: 'ok::Approved', notsub: 'bad::Not submitted', missing: 'warn::Missing marks', returned: 'bad::Returned' };
  return <SimplePage title="Results" sub="Term 2 · Results Day Fri 30 Jan, 08:00" note="Results publish automatically on Results Day once the principal has approved every class."
    stats={[['Classes submitted', `${S.res.filter((r) => !['notsub', 'missing'].includes(r.st)).length} / 16`], ['Checked by admin', String(S.res.filter((r) => r.avg).length), 'Attendance & marks', 'ok'], ['Approved', `${approvedCount(S)} / 16`, S.published ? 'Published' : 'Awaiting sign-off', S.published ? 'ok' : 'info']]}
    table={{ title: 'Year 10 classes', cols: ['Class', 'Teacher', 'Average', 'Status'], rows: S.res.map((r) => [`${r.c} · ${r.s}`, r.t, r.avg ? r.avg + '%' : '—', st[r.st]]) }} />;
}
export { uid };
