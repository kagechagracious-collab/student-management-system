import { Hono } from 'hono'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import { html } from 'hono/html'

const app = new Hono()

// ─── In-memory data store ─────────────────────────────────────────────────────
interface User {
  id: string
  username: string
  password: string
  role: 'admin' | 'teacher'
  name: string
  email: string
  subject?: string
  tscNo?: string
  createdAt: string
  status: 'active' | 'inactive'
}

interface Student {
  id: string
  admissionNo: string
  firstName: string
  lastName: string
  dob: string
  gender: string
  class: string
  stream: string
  guardianName: string
  guardianPhone: string
  guardianEmail: string
  address: string
  enrolledDate: string
  status: 'active' | 'inactive' | 'graduated' | 'transferred'
  photo: string
  subjects: string[]
  grades: { subject: string; grade: string; year: string }[]
  documents: { name: string; type: string; uploadedAt: string; uploadedBy: string }[]
  notes: string
}

interface Log {
  id: string
  userId: string
  userName: string
  action: string
  target: string
  timestamp: string
  ip: string
}

// ─── Exams & Results (Zeraki-style analytics) ─────────────────────────────────
interface Exam {
  id: string
  name: string
  term: string
  year: string
  createdAt: string
  createdBy: string
}

interface ExamResult {
  id: string
  examId: string
  studentId: string
  subject: string
  score: number
  maxScore: number
  enteredBy: string
  updatedAt: string
}

const users: User[] = [
  {
    id: 'u1', username: 'admin', password: 'admin123', role: 'admin',
    name: 'Mr. James Kamau', email: 'admin@kianyagahs.ac.ke',
    createdAt: '2024-01-01', status: 'active'
  },
  {
    id: 'u2', username: 'teacher1', password: 'teacher123', role: 'teacher',
    name: 'Ms. Grace Wanjiku', email: 'g.wanjiku@kianyagahs.ac.ke',
    subject: 'Mathematics', tscNo: '123456', createdAt: '2024-01-15', status: 'active'
  },
  {
    id: 'u3', username: 'teacher2', password: 'pass456', role: 'teacher',
    name: 'Mr. Peter Omondi', email: 'p.omondi@kianyagahs.ac.ke',
    subject: 'English', tscNo: '654321', createdAt: '2024-02-10', status: 'active'
  }
]

const students: Student[] = [
  {
    id: 's1', admissionNo: 'KHS/2024/001', firstName: 'Brian', lastName: 'Kariuki',
    dob: '2007-07-22', gender: 'Male', class: 'Grade 12', stream: 'West',
    guardianName: 'Mary Kariuki', guardianPhone: '0723456789', guardianEmail: '',
    address: 'Kutus Town, Kirinyaga', enrolledDate: '2021-01-12', status: 'active',
    photo: '', subjects: ['Mathematics', 'English', 'History', 'Geography', 'CRE'],
    grades: [
      { subject: 'History', grade: 'A', year: '2024' },
      { subject: 'Geography', grade: 'A-', year: '2024' }
    ],
    documents: [],
    notes: 'Debate club captain.'
  },
  {
    id: 's2', admissionNo: 'KHS/2024/002', firstName: 'Daniel', lastName: 'Njoroge',
    dob: '2008-05-30', gender: 'Male', class: 'Grade 11', stream: 'East',
    guardianName: 'Ruth Njoroge', guardianPhone: '0745678901', guardianEmail: '',
    address: 'Sagana, Kirinyaga', enrolledDate: '2022-01-11', status: 'active',
    photo: '', subjects: ['Mathematics', 'English', 'Business Studies', 'Economics', 'Accounting'],
    grades: [
      { subject: 'Business Studies', grade: 'A', year: '2024' },
      { subject: 'Economics', grade: 'A-', year: '2024' }
    ],
    documents: [],
    notes: ''
  },
  {
    id: 's3', admissionNo: 'KHS/2023/045', firstName: 'Samuel', lastName: 'Akinyi',
    dob: '2009-11-05', gender: 'Male', class: 'Grade 11', stream: 'North',
    guardianName: 'James Akinyi', guardianPhone: '0734567890', guardianEmail: 's.akinyi@email.com',
    address: 'Kerugoya, Kirinyaga', enrolledDate: '2023-01-09', status: 'active',
    photo: '', subjects: ['Mathematics', 'English', 'Kiswahili', 'Physics', 'Chemistry', 'Biology'],
    grades: [
      { subject: 'Physics', grade: 'B', year: '2024' },
      { subject: 'Chemistry', grade: 'B+', year: '2024' }
    ],
    documents: [{ name: 'Transfer Letter', type: 'PDF', uploadedAt: '2023-01-09', uploadedBy: 'admin' }],
    notes: 'Transferred from Kirinyaga High School.'
  },
  {
    id: 's4', admissionNo: 'KHS/2025/001', firstName: 'Frank', lastName: 'Mutua',
    dob: '2010-08-12', gender: 'Male', class: 'Grade 10', stream: 'West',
    guardianName: 'Agnes Mutua', guardianPhone: '0767890123', guardianEmail: '',
    address: 'Kagio, Kirinyaga', enrolledDate: '2025-01-13', status: 'active',
    photo: '', subjects: ['Mathematics', 'English', 'Kiswahili', 'Biology', 'Geography'],
    grades: [],
    documents: [{ name: 'KCPE Certificate', type: 'PDF', uploadedAt: '2025-01-13', uploadedBy: 'admin' }],
    notes: 'New student. KCPE score: 380/500.'
  },
  {
    id: 's5', admissionNo: 'KHS/2023/012', firstName: 'Peter', lastName: 'Nyambura',
    dob: '2009-04-25', gender: 'Male', class: 'Grade 11', stream: 'South',
    guardianName: 'Joseph Nyambura', guardianPhone: '0778901234', guardianEmail: 'p.nyambura@email.com',
    address: 'Kimunye, Kirinyaga', enrolledDate: '2023-01-09', status: 'inactive',
    photo: '', subjects: ['Mathematics', 'English', 'Art & Craft', 'History'],
    grades: [],
    documents: [],
    notes: 'Currently on medical leave.'
  },
  {
    id: 's6', admissionNo: 'KHS/2021/056', firstName: 'Henry', lastName: 'Macharia',
    dob: '2006-12-03', gender: 'Male', class: 'Grade 12', stream: 'North',
    guardianName: 'Jane Macharia', guardianPhone: '0789012345', guardianEmail: '',
    address: 'Mwea, Kirinyaga', enrolledDate: '2021-01-08', status: 'active',
    photo: '', subjects: ['Mathematics', 'English', 'Physics', 'Computer Studies', 'Chemistry'],
    grades: [
      { subject: 'Computer Studies', grade: 'A', year: '2024' },
      { subject: 'Physics', grade: 'A-', year: '2024' }
    ],
    documents: [],
    notes: 'Computer club president. STEM champion.'
  },
  {
    id: 's7', admissionNo: 'KHS/2022/089', firstName: 'David', lastName: 'Waweru',
    dob: '2007-01-18', gender: 'Male', class: 'Grade 12', stream: 'South',
    guardianName: 'John Waweru', guardianPhone: '0756789012', guardianEmail: 'd.waweru@email.com',
    address: 'Thika Road, Kirinyaga', enrolledDate: '2021-01-08', status: 'active',
    photo: '', subjects: ['Mathematics', 'English', 'Biology', 'Chemistry', 'Physics'],
    grades: [
      { subject: 'Mathematics', grade: 'A-', year: '2024' },
      { subject: 'Biology', grade: 'A', year: '2024' },
      { subject: 'Chemistry', grade: 'B+', year: '2024' }
    ],
    documents: [
      { name: 'Medical Certificate', type: 'PDF', uploadedAt: '2023-03-15', uploadedBy: 'teacher1' },
      { name: 'Fee Receipt', type: 'PDF', uploadedAt: '2024-01-10', uploadedBy: 'admin' }
    ],
    notes: 'Science club member. Top student in sciences.'
  },
  {
    id: 's8', admissionNo: 'KHS/2024/004', firstName: 'Kevin', lastName: 'Mwangi',
    dob: '2009-03-18', gender: 'Male', class: 'Grade 10', stream: 'East',
    guardianName: 'Paul Mwangi', guardianPhone: '0712987654', guardianEmail: 'p.mwangi@email.com',
    address: 'Kamuthe, Kirinyaga', enrolledDate: '2024-01-08', status: 'active',
    photo: '', subjects: ['Mathematics', 'English', 'Kiswahili', 'Geography', 'History'],
    grades: [
      { subject: 'Mathematics', grade: 'B+', year: '2024' },
      { subject: 'Geography', grade: 'A', year: '2024' }
    ],
    documents: [{ name: 'Birth Certificate', type: 'PDF', uploadedAt: '2024-01-08', uploadedBy: 'admin' }],
    notes: 'Sports captain. Excellent in Athletics.'
  }
]

const logs: Log[] = [
  { id: 'l1', userId: 'u1', userName: 'admin', action: 'LOGIN', target: 'System', timestamp: new Date(Date.now() - 3600000).toISOString(), ip: '192.168.1.1' },
  { id: 'l2', userId: 'u1', userName: 'admin', action: 'ADD_STUDENT', target: 'Kevin Mwangi (KHS/2024/004)', timestamp: new Date(Date.now() - 7200000).toISOString(), ip: '192.168.1.1' },
  { id: 'l3', userId: 'u2', userName: 'teacher1', action: 'VIEW_STUDENT', target: 'Brian Kariuki', timestamp: new Date(Date.now() - 10800000).toISOString(), ip: '192.168.1.5' },
  { id: 'l4', userId: 'u1', userName: 'admin', action: 'EDIT_STUDENT', target: 'Daniel Njoroge', timestamp: new Date(Date.now() - 86400000).toISOString(), ip: '192.168.1.1' },
  { id: 'l5', userId: 'u3', userName: 'teacher2', action: 'LOGIN', target: 'System', timestamp: new Date(Date.now() - 172800000).toISOString(), ip: '192.168.1.8' },
]

let idCounter = { student: 9, log: 6, user: 4, exam: 2, result: 100 }

// ─── Seed exams + results ─────────────────────────────────────────────────────
const exams: Exam[] = [
  { id: 'e1', name: 'Mid-Term Exam', term: 'Term 1', year: '2024', createdAt: '2024-02-20', createdBy: 'admin' }
]

const examResults: ExamResult[] = [
  // Brian Kariuki (s1) — Grade 12 West
  { id: 'r1', examId: 'e1', studentId: 's1', subject: 'Mathematics', score: 78, maxScore: 100, enteredBy: 'teacher1', updatedAt: '2024-03-01' },
  { id: 'r2', examId: 'e1', studentId: 's1', subject: 'English', score: 85, maxScore: 100, enteredBy: 'teacher2', updatedAt: '2024-03-01' },
  { id: 'r3', examId: 'e1', studentId: 's1', subject: 'History', score: 90, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  { id: 'r4', examId: 'e1', studentId: 's1', subject: 'Geography', score: 82, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  // Daniel Njoroge (s2) — Grade 11 East
  { id: 'r5', examId: 'e1', studentId: 's2', subject: 'Mathematics', score: 65, maxScore: 100, enteredBy: 'teacher1', updatedAt: '2024-03-01' },
  { id: 'r6', examId: 'e1', studentId: 's2', subject: 'English', score: 72, maxScore: 100, enteredBy: 'teacher2', updatedAt: '2024-03-01' },
  { id: 'r7', examId: 'e1', studentId: 's2', subject: 'Business Studies', score: 88, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  { id: 'r8', examId: 'e1', studentId: 's2', subject: 'Economics', score: 76, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  // Samuel Akinyi (s3) — Grade 11 North
  { id: 'r9', examId: 'e1', studentId: 's3', subject: 'Mathematics', score: 88, maxScore: 100, enteredBy: 'teacher1', updatedAt: '2024-03-01' },
  { id: 'r10', examId: 'e1', studentId: 's3', subject: 'English', score: 79, maxScore: 100, enteredBy: 'teacher2', updatedAt: '2024-03-01' },
  { id: 'r11', examId: 'e1', studentId: 's3', subject: 'Physics', score: 84, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  { id: 'r12', examId: 'e1', studentId: 's3', subject: 'Chemistry', score: 77, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  { id: 'r13', examId: 'e1', studentId: 's3', subject: 'Biology', score: 80, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  // Frank Mutua (s4) — Grade 10 West
  { id: 'r14', examId: 'e1', studentId: 's4', subject: 'Mathematics', score: 72, maxScore: 100, enteredBy: 'teacher1', updatedAt: '2024-03-01' },
  { id: 'r15', examId: 'e1', studentId: 's4', subject: 'English', score: 68, maxScore: 100, enteredBy: 'teacher2', updatedAt: '2024-03-01' },
  { id: 'r16', examId: 'e1', studentId: 's4', subject: 'Biology', score: 75, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  { id: 'r17', examId: 'e1', studentId: 's4', subject: 'Geography', score: 70, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  { id: 'r18', examId: 'e1', studentId: 's4', subject: 'Kiswahili', score: 66, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  // Peter Nyambura (s5) — Grade 11 South
  { id: 'r19', examId: 'e1', studentId: 's5', subject: 'Mathematics', score: 55, maxScore: 100, enteredBy: 'teacher1', updatedAt: '2024-03-01' },
  { id: 'r20', examId: 'e1', studentId: 's5', subject: 'English', score: 61, maxScore: 100, enteredBy: 'teacher2', updatedAt: '2024-03-01' },
  { id: 'r21', examId: 'e1', studentId: 's5', subject: 'Art & Craft', score: 82, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  { id: 'r22', examId: 'e1', studentId: 's5', subject: 'History', score: 58, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  // Henry Macharia (s6) — Grade 12 North
  { id: 'r23', examId: 'e1', studentId: 's6', subject: 'Mathematics', score: 92, maxScore: 100, enteredBy: 'teacher1', updatedAt: '2024-03-01' },
  { id: 'r24', examId: 'e1', studentId: 's6', subject: 'English', score: 74, maxScore: 100, enteredBy: 'teacher2', updatedAt: '2024-03-01' },
  { id: 'r25', examId: 'e1', studentId: 's6', subject: 'Physics', score: 89, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  { id: 'r26', examId: 'e1', studentId: 's6', subject: 'Computer Studies', score: 95, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  { id: 'r27', examId: 'e1', studentId: 's6', subject: 'Chemistry', score: 81, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  // David Waweru (s7) — Grade 12 South
  { id: 'r28', examId: 'e1', studentId: 's7', subject: 'Mathematics', score: 84, maxScore: 100, enteredBy: 'teacher1', updatedAt: '2024-03-01' },
  { id: 'r29', examId: 'e1', studentId: 's7', subject: 'English', score: 81, maxScore: 100, enteredBy: 'teacher2', updatedAt: '2024-03-01' },
  { id: 'r30', examId: 'e1', studentId: 's7', subject: 'Biology', score: 90, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  { id: 'r31', examId: 'e1', studentId: 's7', subject: 'Chemistry', score: 78, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  { id: 'r32', examId: 'e1', studentId: 's7', subject: 'Physics', score: 85, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  // Kevin Mwangi (s8) — Grade 10 East
  { id: 'r33', examId: 'e1', studentId: 's8', subject: 'Mathematics', score: 68, maxScore: 100, enteredBy: 'teacher1', updatedAt: '2024-03-01' },
  { id: 'r34', examId: 'e1', studentId: 's8', subject: 'English', score: 71, maxScore: 100, enteredBy: 'teacher2', updatedAt: '2024-03-01' },
  { id: 'r35', examId: 'e1', studentId: 's8', subject: 'Geography', score: 84, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  { id: 'r36', examId: 'e1', studentId: 's8', subject: 'History', score: 77, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' },
  { id: 'r37', examId: 'e1', studentId: 's8', subject: 'Kiswahili', score: 73, maxScore: 100, enteredBy: 'admin', updatedAt: '2024-03-01' }
]

// ─── Grading scale (Kenya 8-4-4 / CBC style) ──────────────────────────────────
const GRADE_SCALE: { grade: string; min: number; remark: string }[] = [
  { grade: 'A',  min: 80, remark: 'Excellent' },
  { grade: 'A-', min: 75, remark: 'Very Good' },
  { grade: 'B+', min: 70, remark: 'Good' },
  { grade: 'B',  min: 65, remark: 'Good' },
  { grade: 'B-', min: 60, remark: 'Fairly Good' },
  { grade: 'C+', min: 55, remark: 'Average' },
  { grade: 'C',  min: 50, remark: 'Average' },
  { grade: 'C-', min: 45, remark: 'Below Average' },
  { grade: 'D+', min: 40, remark: 'Weak' },
  { grade: 'D',  min: 35, remark: 'Weak' },
  { grade: 'D-', min: 30, remark: 'Very Weak' },
  { grade: 'E',  min: 0,  remark: 'Very Weak' }
]

// Grade points (Kenya 8-4-4 mean-points scale): A=12 … E=1
const GRADE_POINTS: Record<string, number> = {
  'A': 12, 'A-': 11, 'B+': 10, 'B': 9, 'B-': 8, 'C+': 7, 'C': 6,
  'C-': 5, 'D+': 4, 'D': 3, 'D-': 2, 'E': 1, 'X': 0, 'Y': 0
}

// All grade columns shown in the Grade Breakdown grid (A → E, then X absent / Y missing)
const BREAKDOWN_GRADES = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'E', 'X', 'Y']

function pctToGrade(pct: number): { grade: string; remark: string } {
  const row = GRADE_SCALE.find(g => pct >= g.min) || GRADE_SCALE[GRADE_SCALE.length - 1]
  return { grade: row.grade, remark: row.remark }
}

function gradeBadgeClass(grade: string): string {
  if (grade.startsWith('A')) return 'badge-success'
  if (grade.startsWith('B')) return 'badge-info'
  if (grade.startsWith('C')) return 'badge-warning'
  return 'badge-danger'
}

function fmt(n: number, dp = 1): string {
  return Number.isFinite(n) ? n.toFixed(dp) : '—'
}

// Escape user-supplied text before putting it into HTML
function esc(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

// URL-safe query builder for the exam pages
function qs(params: Record<string, string>): string {
  const parts = Object.entries(params).filter(([, v]) => v !== '')
  return parts.length ? '?' + parts.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&') : ''
}

function classStreamKey(s: Student): string { return `${s.class} / ${s.stream}` }

// Students in a given class+stream
function streamStudents(className: string, stream: string): Student[] {
  return students.filter(s => s.class === className && s.stream === stream)
}

// All class-stream pairs that actually have students
function allStreams(): { className: string; stream: string; label: string; count: number }[] {
  const seen = new Map<string, { className: string; stream: string; label: string; count: number }>()
  for (const s of students) {
    const k = classStreamKey(s)
    if (!seen.has(k)) seen.set(k, { className: s.class, stream: s.stream, label: k, count: 0 })
    seen.get(k)!.count++
  }
  return [...seen.values()].sort((a, b) => a.label.localeCompare(b.label))
}

// Average percentage for a student in an exam (null when no marks)
function studentExamAverage(examId: string, studentId: string): number | null {
  const rs = examResults.filter(r => r.examId === examId && r.studentId === studentId)
  if (rs.length === 0) return null
  const totalPct = rs.reduce((sum, r) => sum + (r.maxScore ? (r.score / r.maxScore) * 100 : 0), 0)
  return totalPct / rs.length
}

// Ranked merit list for one class-stream in one exam
interface MeritRow {
  rank: number
  student: Student
  total: number
  count: number
  average: number
  grade: string
  remark: string
  perSubject: Record<string, number | null>
}

function buildMeritList(examId: string, className: string, stream: string): MeritRow[] {
  const list = streamStudents(className, stream)
  const subjects = new Set<string>()
  for (const s of list) for (const sub of s.subjects) subjects.add(sub)
  const subjectList = [...subjects].sort()

  const rows: MeritRow[] = list.map(s => {
    const rs = examResults.filter(r => r.examId === examId && r.studentId === s.id)
    const total = rs.reduce((sum, r) => sum + r.score, 0)
    const count = rs.length
    const average = count ? rs.reduce((sum, r) => sum + (r.maxScore ? (r.score / r.maxScore) * 100 : 0), 0) / count : 0
    const { grade, remark } = pctToGrade(average)
    const perSubject: Record<string, number | null> = {}
    for (const sub of subjectList) {
      const r = rs.find(x => x.subject === sub)
      perSubject[sub] = r ? r.score : null
    }
    return { rank: 0, student: s, total, count, average, grade, remark, perSubject }
  })

  // Sort by average desc, then total desc, then name
  const withMarks = rows.filter(r => r.count > 0).sort((a, b) =>
    b.average - a.average || b.total - a.total || a.student.firstName.localeCompare(b.student.firstName))
  const noMarks = rows.filter(r => r.count === 0).sort((a, b) =>
    a.student.firstName.localeCompare(b.student.firstName))
  withMarks.forEach((r, i) => { r.rank = i + 1 })
  return [...withMarks, ...noMarks]
}

// Subject analysis for a class-stream in one exam
interface SubjectStat {
  subject: string
  entered: number
  mean: number
  highest: number
  lowest: number
  gradeCounts: Record<string, number>
}

function buildSubjectStats(examId: string, className: string, stream: string): SubjectStat[] {
  const ids = new Set(streamStudents(className, stream).map(s => s.id))
  const rs = examResults.filter(r => r.examId === examId && ids.has(r.studentId))
  const bySubject = new Map<string, ExamResult[]>()
  for (const r of rs) {
    if (!bySubject.has(r.subject)) bySubject.set(r.subject, [])
    bySubject.get(r.subject)!.push(r)
  }
  const out: SubjectStat[] = []
  for (const [subject, list] of bySubject) {
    const pcts = list.map(r => r.maxScore ? (r.score / r.maxScore) * 100 : 0)
    const gradeCounts: Record<string, number> = {}
    for (const p of pcts) {
      const { grade } = pctToGrade(p)
      gradeCounts[grade] = (gradeCounts[grade] || 0) + 1
    }
    out.push({
      subject,
      entered: list.length,
      mean: pcts.reduce((a, b) => a + b, 0) / pcts.length,
      highest: Math.max(...pcts),
      lowest: Math.min(...pcts),
      gradeCounts
    })
  }
  return out.sort((a, b) => b.mean - a.mean)
}

function getExam(id: string): Exam | undefined { return exams.find(e => e.id === id) }

// ─── Grade breakdown (per subject, per stream, with a class summary row) ──────
interface BreakdownRow {
  label: string
  isTotal: boolean
  counts: Record<string, number>
  entries: number
  meanMarks: number
  marksDev: number
  meanPoints: number
  pointsDev: number
  grade: string
  teachers: string
  tscNos: string
}

function gradePointsFor(pct: number): number {
  return GRADE_POINTS[pctToGrade(pct).grade] ?? 0
}

function emptyCounts(): Record<string, number> {
  const c: Record<string, number> = {}
  for (const g of BREAKDOWN_GRADES) c[g] = 0
  return c
}

function blankRow(label: string, isTotal: boolean): BreakdownRow {
  return {
    label, isTotal, counts: emptyCounts(), entries: 0,
    meanMarks: NaN, marksDev: NaN, meanPoints: NaN, pointsDev: NaN,
    grade: '—', teachers: '', tscNos: ''
  }
}

function fillRow(
  row: BreakdownRow,
  results: ExamResult[],
  registeredNoMark: number,
  classMarks?: number,
  classPoints?: number
): BreakdownRow {
  const pcts = results.map(r => r.maxScore ? (r.score / r.maxScore) * 100 : 0)
  for (const p of pcts) {
    const g = pctToGrade(p).grade
    if (row.counts[g] === undefined) row.counts[g] = 0
    row.counts[g]++
  }
  row.counts['Y'] = (row.counts['Y'] || 0) + registeredNoMark
  row.entries = results.length

  if (pcts.length) {
    row.meanMarks = pcts.reduce((a, b) => a + b, 0) / pcts.length
    row.meanPoints = pcts.reduce((a, p) => a + gradePointsFor(p), 0) / pcts.length
  }
  if (pcts.length && classMarks !== undefined) {
    row.marksDev = row.meanMarks - classMarks
    row.pointsDev = row.meanPoints - (classPoints ?? 0)
  }
  if (Number.isFinite(row.meanPoints)) row.grade = pctToGrade(row.meanMarks).grade
  return row
}

function subjectBreakdown(examId: string, className: string, subject: string): BreakdownRow[] {
  const classStudentsList = students.filter(s => s.class === className)
  const classIds = new Set(classStudentsList.map(s => s.id))
  const classResults = examResults.filter(r => r.examId === examId && r.subject === subject && classIds.has(r.studentId))

  const classPcts = classResults.map(r => r.maxScore ? (r.score / r.maxScore) * 100 : 0)
  const classMeanMarks = classPcts.length ? classPcts.reduce((a, b) => a + b, 0) / classPcts.length : NaN
  const classMeanPoints = classPcts.length
    ? classPcts.reduce((a, p) => a + gradePointsFor(p), 0) / classPcts.length : NaN

  const streamsInClass = [...new Set(classStudentsList.map(s => s.stream))].sort()

  const rows: BreakdownRow[] = streamsInClass.map(st => {
    const stStudents = classStudentsList.filter(s => s.stream === st)
    const stIds = new Set(stStudents.map(s => s.id))
    const results = classResults.filter(r => stIds.has(r.studentId))
    const registered = stStudents.filter(s => s.subjects.includes(subject)).length
    const noMark = Math.max(0, registered - results.length)

    const row = blankRow(`${className} ${st}`, false)
    fillRow(row, results, noMark, classMeanMarks, classMeanPoints)
    row.teachers = teacherNamesFor(results)
    row.tscNos = teacherTscsFor(results)
    return row
  })

  // Class summary row across all streams
  const classRow = blankRow(className, true)
  fillRow(classRow, classResults, Math.max(0, classStudentsList.filter(s => s.subjects.includes(subject)).length - classResults.length))
  classRow.teachers = teacherNamesFor(classResults)
  classRow.tscNos = teacherTscsFor(classResults)

  return [...rows, classRow]
}

// Teachers who entered marks for a subject, plus their TSC numbers
function teacherNamesFor(results: ExamResult[]): string {
  const names = new Set<string>()
  for (const r of results) {
    const u = users.find(u => u.username === r.enteredBy)
    if (u) names.add(u.name)
  }
  return [...names].join(', ')
}

function teacherTscsFor(results: ExamResult[]): string {
  const nos = new Set<string>()
  for (const r of results) {
    const u = users.find(u => u.username === r.enteredBy)
    if (u?.tscNo) nos.add(u.tscNo)
  }
  return [...nos].join(', ')
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function addLog(userId: string, userName: string, action: string, target: string) {
  logs.unshift({
    id: `l${idCounter.log++}`, userId, userName, action, target,
    timestamp: new Date().toISOString(), ip: '127.0.0.1'
  })
  if (logs.length > 200) logs.pop()
}

function getSession(c: any): { user: User | null } {
  const sid = getCookie(c, 'session')
  if (!sid) return { user: null }
  const user = users.find(u => u.id === sid && u.status === 'active')
  return { user: user || null }
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function actionBadge(action: string): string {
  const map: Record<string, string> = {
    'LOGIN': 'badge-info', 'LOGOUT': 'badge-secondary',
    'ADD_STUDENT': 'badge-success', 'EDIT_STUDENT': 'badge-warning',
    'DELETE_STUDENT': 'badge-danger', 'VIEW_STUDENT': 'badge-info',
    'ADD_USER': 'badge-success', 'EDIT_USER': 'badge-warning', 'DELETE_USER': 'badge-danger',
    'UPLOAD_DOC': 'badge-teal', 'DELETE_DOC': 'badge-danger'
  }
  return map[action] || 'badge-secondary'
}

// ─── Layout ───────────────────────────────────────────────────────────────────
function layout(title: string, body: string, user: User | null, activePage = ''): string {
  const nav = user ? `
  <nav class="sidebar" id="sidebar">
    <div class="sidebar-header">
      <div class="school-logo">
        <div class="logo-icon"><i class="fas fa-graduation-cap"></i></div>
        <div class="logo-text">
          <span class="school-name">Kianyaga</span>
          <span class="school-sub">High School DBMS</span>
        </div>
      </div>
      <button class="sidebar-toggle" onclick="toggleSidebar()"><i class="fas fa-bars"></i></button>
    </div>
    <div class="sidebar-user">
      <div class="user-avatar">${user.name.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
      <div class="user-info">
        <div class="user-name">${user.name}</div>
        <div class="user-role ${user.role}">${user.role.toUpperCase()}</div>
      </div>
    </div>
    <ul class="nav-menu">
      <li><a href="/dashboard" class="nav-link ${activePage==='dashboard'?'active':''}"><i class="fas fa-tachometer-alt"></i><span>Dashboard</span></a></li>
      <li><a href="/students" class="nav-link ${activePage==='students'?'active':''}"><i class="fas fa-user-graduate"></i><span>Students</span></a></li>
      <li><a href="/search" class="nav-link ${activePage==='search'?'active':''}"><i class="fas fa-search"></i><span>Search & Filter</span></a></li>
      <li><a href="/documents" class="nav-link ${activePage==='documents'?'active':''}"><i class="fas fa-folder-open"></i><span>Documents</span></a></li>
      <li class="nav-divider"><span>Academics</span></li>
      <li><a href="/exams" class="nav-link ${activePage==='exams'?'active':''}"><i class="fas fa-clipboard-list"></i><span>Exams &amp; Analysis</span></a></li>
      ${user.role==='admin' ? `
      <li class="nav-divider"><span>Administration</span></li>
      <li><a href="/admin" class="nav-link ${activePage==='admin'?'active':''}"><i class="fas fa-cog"></i><span>Control Panel</span></a></li>
      <li><a href="/logs" class="nav-link ${activePage==='logs'?'active':''}"><i class="fas fa-history"></i><span>Activity Logs</span></a></li>
      ` : ''}
    </ul>
    <div class="sidebar-footer">
      <a href="/logout" class="logout-btn"><i class="fas fa-sign-out-alt"></i><span>Logout</span></a>
    </div>
  </nav>
  <div class="main-wrapper">
    <header class="top-bar">
      <button class="menu-btn" onclick="toggleSidebar()"><i class="fas fa-bars"></i></button>
      <div class="top-bar-title">${title}</div>
      <div class="top-bar-actions">
        <div class="notifications">
          <button class="notif-btn"><i class="fas fa-bell"></i><span class="badge-dot"></span></button>
        </div>
        <div class="top-user">
          <div class="top-avatar">${user.name.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
          <span>${user.name.split(' ')[1] || user.name}</span>
        </div>
      </div>
    </header>
    <main class="content">
      ${body}
    </main>
    <footer class="content-footer">
      <div class="footer-inner">
        <div class="footer-left">
          <i class="fas fa-graduation-cap"></i>
          <strong>Kianyaga High School DBMS</strong> &copy; ${new Date().getFullYear()} — All rights reserved.
        </div>
        <div class="footer-right">
          <span><i class="fas fa-envelope"></i> support@kianyagahs.ac.ke</span>
          <span><i class="fas fa-lock"></i> Privacy Policy</span>
          <span>v2.1.0</span>
        </div>
      </div>
    </footer>
  </div>` : body

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — Kianyaga High School DBMS</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    /* ── Reset & Base ───────────────────────────────── */
    *{margin:0;padding:0;box-sizing:border-box}
    :root{
      --primary:#0d3b7a;--primary-dark:#082d5e;--primary-light:#1a5cb8;
      --teal:#0fa38a;--teal-dark:#0c8571;--teal-light:#e6f7f4;
      --success:#22c55e;--warning:#f59e0b;--danger:#ef4444;--info:#3b82f6;
      --gray-50:#f8fafc;--gray-100:#f1f5f9;--gray-200:#e2e8f0;--gray-300:#cbd5e1;
      --gray-400:#94a3b8;--gray-500:#64748b;--gray-600:#475569;--gray-700:#334155;
      --gray-800:#1e293b;--gray-900:#0f172a;
      --sidebar-w:260px;--topbar-h:64px;
    }
    body{font-family:'Inter',sans-serif;background:var(--gray-50);color:var(--gray-800);min-height:100vh;display:flex}
    body.login-body-page{display:block;background:none}
    a{text-decoration:none;color:inherit}
    button{cursor:pointer;border:none;background:none;font-family:inherit}
    input,select,textarea{font-family:inherit}

    /* ── Sidebar ────────────────────────────────────── */
    .sidebar{width:var(--sidebar-w);min-height:100vh;background:linear-gradient(180deg,var(--primary-dark) 0%,var(--primary) 100%);display:flex;flex-direction:column;position:fixed;left:0;top:0;z-index:100;transition:transform .3s ease}
    .sidebar-header{padding:20px 16px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.1)}
    .school-logo{display:flex;align-items:center;gap:10px}
    .logo-icon{width:40px;height:40px;background:var(--teal);border-radius:10px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px}
    .logo-text{display:flex;flex-direction:column}
    .school-name{color:#fff;font-weight:700;font-size:14px;line-height:1.2}
    .school-sub{color:rgba(255,255,255,.6);font-size:10px;line-height:1.2}
    .sidebar-toggle{color:rgba(255,255,255,.7);font-size:16px;display:none}
    .sidebar-user{padding:16px;border-bottom:1px solid rgba(255,255,255,.1);display:flex;align-items:center;gap:10px}
    .user-avatar{width:38px;height:38px;background:var(--teal);border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:14px;flex-shrink:0}
    .user-info{min-width:0}
    .user-name{color:#fff;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .user-role{font-size:10px;font-weight:600;padding:2px 8px;border-radius:20px;display:inline-block;margin-top:2px}
    .user-role.admin{background:rgba(239,68,68,.2);color:#fca5a5}
    .user-role.teacher{background:rgba(15,163,138,.2);color:#5eead4}
    .nav-menu{list-style:none;flex:1;padding:12px 0;overflow-y:auto}
    .nav-menu li{margin:2px 8px}
    .nav-divider{margin:12px 8px 4px!important}
    .nav-divider span{color:rgba(255,255,255,.4);font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.1em;padding:0 8px}
    .nav-link{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;color:rgba(255,255,255,.75);font-size:13.5px;font-weight:500;transition:all .2s}
    .nav-link:hover,.nav-link.active{background:rgba(255,255,255,.12);color:#fff}
    .nav-link.active{background:var(--teal);color:#fff}
    .nav-link i{width:18px;text-align:center;font-size:14px}
    .sidebar-footer{padding:12px;border-top:1px solid rgba(255,255,255,.1)}
    .logout-btn{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;color:rgba(255,255,255,.7);font-size:13.5px;font-weight:500;transition:all .2s;width:100%}
    .logout-btn:hover{background:rgba(239,68,68,.2);color:#fca5a5}
    .logout-btn i{width:18px;text-align:center}

    /* ── Main Wrapper ───────────────────────────────── */
    .main-wrapper{margin-left:var(--sidebar-w);flex:1;display:flex;flex-direction:column;min-height:100vh;transition:margin-left .3s ease}
    .top-bar{height:var(--topbar-h);background:#fff;border-bottom:1px solid var(--gray-200);display:flex;align-items:center;padding:0 24px;gap:16px;position:sticky;top:0;z-index:50;box-shadow:0 1px 3px rgba(0,0,0,.05)}
    .menu-btn{color:var(--gray-500);font-size:18px;padding:4px;display:none}
    .top-bar-title{flex:1;font-size:17px;font-weight:600;color:var(--gray-800)}
    .top-bar-actions{display:flex;align-items:center;gap:12px}
    .notif-btn{position:relative;color:var(--gray-500);font-size:18px;padding:6px;border-radius:8px}
    .notif-btn:hover{background:var(--gray-100)}
    .badge-dot{position:absolute;top:4px;right:4px;width:8px;height:8px;background:var(--danger);border-radius:50%;border:2px solid #fff}
    .top-user{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--gray-600);font-weight:500}
    .top-avatar{width:32px;height:32px;background:var(--primary);border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-size:12px;font-weight:700}
    .content{flex:1;padding:24px}

    /* ── Footer ─────────────────────────────────────── */
    .content-footer{background:#fff;border-top:1px solid var(--gray-200);padding:14px 24px}
    .footer-inner{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}
    .footer-left{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--gray-500)}
    .footer-left i{color:var(--primary)}
    .footer-right{display:flex;align-items:center;gap:16px;font-size:12px;color:var(--gray-500)}
    .footer-right span{display:flex;align-items:center;gap:4px}
    .footer-right i{color:var(--teal)}

    /* ── Cards ──────────────────────────────────────── */
    .card{background:#fff;border-radius:12px;border:1px solid var(--gray-200);overflow:hidden}
    .card-header{padding:16px 20px;border-bottom:1px solid var(--gray-200);display:flex;align-items:center;justify-content:space-between}
    .card-header h3{font-size:15px;font-weight:600;color:var(--gray-800)}
    .card-body{padding:20px}

    /* ── Stat Cards ─────────────────────────────────── */
    .stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:24px}
    .stat-card{background:#fff;border-radius:12px;padding:20px;border:1px solid var(--gray-200);display:flex;align-items:center;gap:16px;transition:transform .2s,box-shadow .2s}
    .stat-card:hover{transform:translateY(-2px);box-shadow:0 8px 25px rgba(0,0,0,.08)}
    .stat-icon{width:52px;height:52px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0}
    .stat-icon.blue{background:rgba(13,59,122,.1);color:var(--primary)}
    .stat-icon.teal{background:var(--teal-light);color:var(--teal)}
    .stat-icon.green{background:rgba(34,197,94,.1);color:var(--success)}
    .stat-icon.orange{background:rgba(245,158,11,.1);color:var(--warning)}
    .stat-icon.red{background:rgba(239,68,68,.1);color:var(--danger)}
    .stat-info .stat-value{font-size:28px;font-weight:700;color:var(--gray-800);line-height:1}
    .stat-info .stat-label{font-size:12px;color:var(--gray-500);margin-top:4px}
    .stat-info .stat-change{font-size:11px;color:var(--success);margin-top:4px;display:flex;align-items:center;gap:4px}

    /* ── Buttons ────────────────────────────────────── */
    .btn{display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:8px;font-size:13.5px;font-weight:500;transition:all .2s;cursor:pointer}
    .btn-primary{background:var(--primary);color:#fff}
    .btn-primary:hover{background:var(--primary-light)}
    .btn-teal{background:var(--teal);color:#fff}
    .btn-teal:hover{background:var(--teal-dark)}
    .btn-danger{background:var(--danger);color:#fff}
    .btn-danger:hover{background:#dc2626}
    .btn-outline{background:#fff;color:var(--gray-700);border:1px solid var(--gray-300)}
    .btn-outline:hover{background:var(--gray-50);border-color:var(--gray-400)}
    .btn-sm{padding:5px 12px;font-size:12px}
    .btn-icon{padding:7px;border-radius:7px;font-size:14px}
    .btn-icon.edit{background:rgba(13,59,122,.08);color:var(--primary)}
    .btn-icon.edit:hover{background:rgba(13,59,122,.15)}
    .btn-icon.delete{background:rgba(239,68,68,.08);color:var(--danger)}
    .btn-icon.delete:hover{background:rgba(239,68,68,.15)}
    .btn-icon.view{background:var(--teal-light);color:var(--teal)}
    .btn-icon.view:hover{background:rgba(15,163,138,.2)}

    /* ── Badges ─────────────────────────────────────── */
    .badge{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:20px;font-size:11px;font-weight:600}
    .badge-success{background:rgba(34,197,94,.1);color:#15803d}
    .badge-warning{background:rgba(245,158,11,.1);color:#b45309}
    .badge-danger{background:rgba(239,68,68,.1);color:#b91c1c}
    .badge-info{background:rgba(59,130,246,.1);color:#1d4ed8}
    .badge-secondary{background:var(--gray-100);color:var(--gray-600)}
    .badge-teal{background:var(--teal-light);color:var(--teal-dark)}
    .badge-primary{background:rgba(13,59,122,.1);color:var(--primary)}

    /* ── Forms ──────────────────────────────────────── */
    .form-group{margin-bottom:16px}
    .form-label{display:block;font-size:13px;font-weight:500;color:var(--gray-700);margin-bottom:6px}
    .form-label.required::after{content:" *";color:var(--danger)}
    .form-control{width:100%;padding:9px 13px;border:1px solid var(--gray-300);border-radius:8px;font-size:13.5px;color:var(--gray-800);background:#fff;transition:border .2s,box-shadow .2s;outline:none}
    .form-control:focus{border-color:var(--primary);box-shadow:0 0 0 3px rgba(13,59,122,.1)}
    .form-control::placeholder{color:var(--gray-400)}
    select.form-control{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 10px center;background-size:16px;padding-right:36px}
    textarea.form-control{resize:vertical;min-height:80px}
    .form-row{display:grid;grid-template-columns:1fr 1fr;gap:16px}
    .form-row.three{grid-template-columns:1fr 1fr 1fr}
    .pass-wrapper{position:relative}
    .pass-wrapper .form-control{padding-right:40px}
    .pass-toggle{position:absolute;right:12px;top:50%;transform:translateY(-50%);color:var(--gray-400);font-size:14px;cursor:pointer}
    .pass-toggle:hover{color:var(--gray-600)}

    /* ── Table ──────────────────────────────────────── */
    .table-wrapper{overflow-x:auto}
    table{width:100%;border-collapse:collapse}
    thead tr{background:var(--gray-50);border-bottom:2px solid var(--gray-200)}
    th{padding:11px 14px;text-align:left;font-size:12px;font-weight:600;color:var(--gray-500);text-transform:uppercase;letter-spacing:.05em;white-space:nowrap}
    td{padding:12px 14px;border-bottom:1px solid var(--gray-100);font-size:13.5px;color:var(--gray-700);vertical-align:middle}
    tr:last-child td{border-bottom:none}
    tbody tr:hover{background:var(--gray-50)}
    .student-cell{display:flex;align-items:center;gap:10px}
    .student-avatar{width:34px;height:34px;border-radius:8px;background:var(--primary);display:flex;align-items:center;justify-content:center;color:#fff;font-size:13px;font-weight:600;flex-shrink:0}
    .student-avatar.f{background:var(--teal)}
    .student-name{font-weight:600;color:var(--gray-800);font-size:13.5px}
    .student-id{font-size:11px;color:var(--gray-400)}
    .actions-cell{display:flex;gap:6px;align-items:center}
    .empty-state{text-align:center;padding:48px 20px;color:var(--gray-400)}
    .empty-state i{font-size:48px;margin-bottom:12px;opacity:.4}
    .empty-state p{font-size:14px}

    /* ── Tabs ───────────────────────────────────────── */
    .tabs{display:flex;gap:2px;background:var(--gray-100);padding:4px;border-radius:10px;margin-bottom:20px;flex-wrap:wrap}
    .tab-btn{flex:1;min-width:80px;padding:8px 14px;border-radius:7px;font-size:13px;font-weight:500;color:var(--gray-600);transition:all .2s;text-align:center}
    .tab-btn.active{background:#fff;color:var(--primary);box-shadow:0 1px 3px rgba(0,0,0,.1)}
    .tab-btn:hover:not(.active){background:rgba(255,255,255,.6);color:var(--gray-700)}
    .tab-content{display:none}
    .tab-content.active{display:block}

    /* ── Search bar ─────────────────────────────────── */
    .search-bar{position:relative;flex:1;max-width:400px}
    .search-bar input{padding-left:36px}
    .search-bar i{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--gray-400);font-size:13px}

    /* ── Login Page ─────────────────────────────────── */
    .login-page{min-height:100vh;width:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--primary-dark) 0%,var(--primary) 50%,var(--primary-light) 100%);padding:20px}
    .login-card{background:#fff;border-radius:16px;width:100%;max-width:440px;overflow:hidden;box-shadow:0 25px 60px rgba(0,0,0,.25)}
    .login-header{background:linear-gradient(135deg,var(--primary-dark),var(--primary-light));padding:28px 32px;text-align:center}
    .login-logo{width:64px;height:64px;background:rgba(255,255,255,.15);border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:28px;color:#fff;margin:0 auto 12px}
    .login-title{color:#fff;font-size:18px;font-weight:700;line-height:1.3}
    .login-sub{color:rgba(255,255,255,.75);font-size:13px;margin-top:4px}
    .login-body{padding:28px 32px}
    .login-body h2{font-size:20px;font-weight:700;color:var(--gray-800);margin-bottom:4px}
    .login-body p{font-size:13px;color:var(--gray-500);margin-bottom:24px}
    .login-footer-note{margin-top:24px;padding-top:20px;border-top:1px solid var(--gray-100);font-size:11px;color:var(--gray-400);text-align:center}
    .role-selector{display:flex;gap:8px;margin-bottom:20px}
    .role-option{flex:1;border:2px solid var(--gray-200);border-radius:10px;padding:12px;text-align:center;cursor:pointer;transition:all .2s}
    .role-option.selected{border-color:var(--primary);background:rgba(13,59,122,.04)}
    .role-option i{font-size:22px;color:var(--gray-400);margin-bottom:4px;display:block}
    .role-option.selected i{color:var(--primary)}
    .role-option span{font-size:12px;font-weight:600;color:var(--gray-500)}
    .role-option.selected span{color:var(--primary)}
    .demo-creds{background:var(--gray-50);border:1px solid var(--gray-200);border-radius:8px;padding:12px;margin-top:16px;font-size:12px;color:var(--gray-600)}
    .demo-creds strong{display:block;margin-bottom:4px;color:var(--gray-700)}
    .demo-creds code{background:var(--gray-200);padding:1px 6px;border-radius:4px;font-size:11px}
    .alert{padding:10px 14px;border-radius:8px;font-size:13px;margin-bottom:16px;display:flex;align-items:center;gap:8px}
    .alert-danger{background:rgba(239,68,68,.08);color:#b91c1c;border:1px solid rgba(239,68,68,.2)}

    /* ── Detail View ────────────────────────────────── */
    .detail-hero{background:linear-gradient(135deg,var(--primary-dark),var(--primary-light));border-radius:12px;padding:24px;margin-bottom:24px;display:flex;align-items:center;gap:20px;color:#fff}
    .detail-avatar{width:72px;height:72px;border-radius:14px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:700;flex-shrink:0}
    .detail-avatar.f{background:rgba(15,163,138,.4)}
    .detail-name{font-size:22px;font-weight:700}
    .detail-meta{font-size:13px;opacity:.85;margin-top:4px;display:flex;gap:16px;flex-wrap:wrap}
    .detail-meta span{display:flex;align-items:center;gap:6px}
    .info-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
    .info-item label{font-size:11px;color:var(--gray-500);font-weight:600;text-transform:uppercase;letter-spacing:.05em;display:block;margin-bottom:3px}
    .info-item p{font-size:13.5px;color:var(--gray-800);font-weight:500}

    /* ── Modal ──────────────────────────────────────── */
    .modal-overlay{display:none;position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:200;align-items:center;justify-content:center;padding:20px}
    .modal-overlay.open{display:flex}
    .modal{background:#fff;border-radius:14px;width:100%;max-width:680px;max-height:90vh;overflow-y:auto;box-shadow:0 25px 60px rgba(0,0,0,.2)}
    .modal-header{padding:20px 24px;border-bottom:1px solid var(--gray-200);display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;background:#fff;z-index:1}
    .modal-header h3{font-size:16px;font-weight:600;color:var(--gray-800)}
    .modal-close{color:var(--gray-400);font-size:18px;padding:4px;border-radius:6px;line-height:1}
    .modal-close:hover{background:var(--gray-100);color:var(--gray-600)}
    .modal-body{padding:24px}
    .modal-footer{padding:16px 24px;border-top:1px solid var(--gray-200);display:flex;justify-content:flex-end;gap:8px;position:sticky;bottom:0;background:#fff}

    /* ── Page Header ────────────────────────────────── */
    .page-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:24px;flex-wrap:wrap;gap:12px}
    .page-header-left h1{font-size:22px;font-weight:700;color:var(--gray-800)}
    .page-header-left p{font-size:13px;color:var(--gray-500);margin-top:2px}
    .breadcrumb{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--gray-400);margin-bottom:4px}
    .breadcrumb a{color:var(--primary);font-weight:500}
    .breadcrumb i{font-size:10px}

    /* ── Misc ───────────────────────────────────────── */
    .section-divider{border:none;border-top:1px solid var(--gray-200);margin:20px 0}
    .text-muted{color:var(--gray-500)}
    .text-primary{color:var(--primary)}
    .text-teal{color:var(--teal)}
    .fw-600{font-weight:600}
    .mt-4{margin-top:16px}
    .mb-4{margin-bottom:16px}
    .d-flex{display:flex}
    .align-center{align-items:center}
    .gap-2{gap:8px}
    .gap-3{gap:12px}
    .flex-1{flex:1}
    .grid-2{display:grid;grid-template-columns:1fr 1fr;gap:20px}
    .grid-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px}
    .doc-item{display:flex;align-items:center;gap:12px;padding:12px;border:1px solid var(--gray-200);border-radius:8px;background:var(--gray-50);margin-bottom:8px}
    .doc-icon{width:36px;height:36px;background:rgba(13,59,122,.1);border-radius:8px;display:flex;align-items:center;justify-content:center;color:var(--primary);font-size:16px;flex-shrink:0}
    .doc-info{flex:1;min-width:0}
    .doc-name{font-size:13px;font-weight:600;color:var(--gray-800);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .doc-meta{font-size:11px;color:var(--gray-400);margin-top:2px}
    .grade-table td,.grade-table th{padding:8px 12px}
    .filter-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-bottom:16px}
    .filter-bar .form-group{margin-bottom:0}
    .filter-bar label{font-size:11px;font-weight:600;color:var(--gray-500);display:block;margin-bottom:4px}
    .back-link{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--primary);font-weight:500;margin-bottom:16px}
    .back-link:hover{text-decoration:underline}
    .tag{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;background:rgba(13,59,122,.08);color:var(--primary);border-radius:6px;font-size:11px;font-weight:500;margin:2px}
    .status-dot{width:7px;height:7px;border-radius:50%;display:inline-block;margin-right:4px}
    .status-dot.active{background:var(--success)}
    .status-dot.inactive{background:var(--warning)}
    .status-dot.graduated{background:var(--info)}
    .status-dot.transferred{background:var(--gray-400)}

    /* ── Responsive ─────────────────────────────────── */
    @media(max-width:768px){
      .sidebar{transform:translateX(-100%)}
      .sidebar.open{transform:translateX(0)}
      .sidebar-toggle{display:flex}
      .menu-btn{display:flex}
      .main-wrapper{margin-left:0}
      .stats-grid{grid-template-columns:repeat(2,1fr)}
      .form-row,.form-row.three{grid-template-columns:1fr}
      .grid-2,.grid-3{grid-template-columns:1fr}
      .filter-bar{flex-direction:column}
      .filter-bar .form-group{width:100%}
      .footer-inner{flex-direction:column;text-align:center}
      .detail-meta{flex-direction:column;gap:6px}
    }
    @media(max-width:480px){
      .stats-grid{grid-template-columns:1fr}
      .top-bar-title{display:none}
    }

    /* ── Exams & Analysis ───────────────────────────── */
    .exam-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px}
    .exam-card{background:#fff;border:1px solid var(--gray-200);border-radius:12px;padding:18px;transition:transform .2s,box-shadow .2s;display:flex;flex-direction:column;gap:10px}
    .exam-card:hover{transform:translateY(-2px);box-shadow:0 8px 25px rgba(0,0,0,.08)}
    .exam-card-title{font-size:15px;font-weight:700;color:var(--gray-800)}
    .exam-card-meta{font-size:12px;color:var(--gray-500);display:flex;gap:10px;flex-wrap:wrap}
    .stream-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
    .stream-tab{padding:7px 14px;border-radius:8px;font-size:12.5px;font-weight:600;background:#fff;border:1px solid var(--gray-300);color:var(--gray-600);transition:all .2s}
    .stream-tab:hover{border-color:var(--teal);color:var(--teal)}
    .stream-tab.active{background:var(--teal);border-color:var(--teal);color:#fff}
    .rank-badge{display:inline-flex;align-items:center;justify-content:center;min-width:30px;height:30px;border-radius:50%;font-size:12px;font-weight:700;background:var(--gray-100);color:var(--gray-600)}
    .rank-badge.gold{background:rgba(245,158,11,.15);color:#b45309}
    .rank-badge.silver{background:rgba(148,163,184,.2);color:#475569}
    .rank-badge.bronze{background:rgba(180,83,9,.12);color:#92400e}
    .analysis-table th,.analysis-table td{padding:7px 8px;font-size:12px;white-space:nowrap}
    .analysis-table td.num,.analysis-table th.num{text-align:center}
    .mark-input{width:62px;padding:5px 7px;border:1px solid var(--gray-300);border-radius:6px;font-size:12.5px;text-align:center}
    .mark-input:focus{border-color:var(--primary);box-shadow:0 0 0 2px rgba(13,59,122,.1);outline:none}
    .dist-bar{display:flex;height:10px;border-radius:5px;overflow:hidden;background:var(--gray-100)}
    .dist-bar span{display:block;height:100%}
    .report-form{background:#fff;max-width:820px;margin:0 auto;padding:32px;border:1px solid var(--gray-200);border-radius:12px}
    .report-form h1{font-size:20px;text-align:center;color:var(--primary);margin-bottom:4px}
    .report-form h2{font-size:13px;text-align:center;font-weight:500;color:var(--gray-500);margin-bottom:20px}
    .report-head{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;border-bottom:2px solid var(--gray-200);padding-bottom:14px;margin-bottom:16px;font-size:12.5px}
    .report-head .lbl{color:var(--gray-400);font-size:11px;text-transform:uppercase;letter-spacing:.04em}
    .report-head .val{font-weight:600;color:var(--gray-800)}
    .report-table td,.report-table th{font-size:12.5px}
    .report-summary{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:16px 0}
    .report-summary .box{background:var(--gray-50);border:1px solid var(--gray-200);border-radius:8px;padding:10px;text-align:center}
    .report-summary .box .n{font-size:17px;font-weight:700;color:var(--primary)}
    .report-summary .box .l{font-size:10.5px;color:var(--gray-500);text-transform:uppercase;letter-spacing:.04em;margin-top:2px}

    /* ── Grade Breakdown view ───────────────────────── */
    .module-bar{display:flex;align-items:center;gap:4px;flex-wrap:wrap;background:var(--teal);border-radius:10px;padding:6px 8px;margin-bottom:20px}
    .module-bar .module-tab{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:7px;font-size:12.5px;font-weight:600;color:rgba(255,255,255,.88);transition:background .2s,color .2s}
    .module-bar .module-tab:hover{background:rgba(0,0,0,.18);color:#fff}
    .module-bar .module-tab.active{background:rgba(0,0,0,.3);color:#fff}
    .module-bar .module-tab i{font-size:12px;opacity:.9}
    .module-bar-right{margin-left:auto}

    .breakdown-toolbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}
    .breakdown-toolbar label{font-size:11px;font-weight:700;color:var(--gray-500);text-transform:uppercase;letter-spacing:.05em}
    .mint-select{appearance:none;background:var(--teal-light);border:1px solid rgba(15,163,138,.35);border-radius:8px;padding:9px 38px 9px 13px;font-size:13px;font-weight:600;color:var(--teal-dark);
      background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%230c8571' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.8' d='M6 8l4 4 4-4'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;background-size:16px;cursor:pointer;min-width:190px}
    .mint-select:focus{outline:none;border-color:var(--teal);box-shadow:0 0 0 3px rgba(15,163,138,.15)}

    .breakdown-card{background:#fff;border:1px solid var(--gray-200);border-radius:10px;padding:18px 18px 8px}
    .breakdown-card h2{font-size:16px;font-weight:700;color:var(--gray-800);margin-bottom:2px}
    .breakdown-card .sub{font-size:12px;color:var(--gray-500);margin-bottom:14px}
    .breakdown-wrap{overflow-x:auto}
    .breakdown-table{border-collapse:collapse;width:100%;font-size:12px}
    .breakdown-table th{background:#fff;color:var(--gray-700);font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:.02em;
      padding:8px 7px;border:1px solid var(--gray-200);text-align:center;white-space:nowrap;line-height:1.25}
    .breakdown-table td{padding:8px 7px;border:1px solid var(--gray-200);text-align:center;color:var(--gray-700);white-space:nowrap}
    .breakdown-table td.bd-label{text-align:left;font-weight:700;color:var(--gray-800);background:#fff;position:sticky;left:0;z-index:1;min-width:120px}
    .breakdown-table tbody tr:nth-child(even) td{background:#fafcfb}
    .breakdown-table tbody tr:nth-child(even) td.bd-label{background:#fafcfb}
    .breakdown-table td.bd-zero{color:var(--gray-300)}
    .breakdown-table tr.bd-total td{background:#e3f6ef!important;font-weight:700;color:#0b6b57;border-color:#b9e6d8}
    .breakdown-table tr.bd-total td.bd-label{color:#075e4c;background:#e3f6ef!important}
    .breakdown-table td.bd-neg{color:#c2410c}
    .breakdown-table td.bd-pos{color:#15803d}
    .breakdown-table td.bd-grade{font-weight:700}
    .breakdown-table td.bd-teacher{text-align:left;white-space:normal;min-width:120px}
    .breakdown-note{font-size:11px;color:var(--gray-400);margin-top:10px;padding-bottom:8px}
    .breakdown-foot{display:flex;justify-content:flex-end;margin-top:16px}
    @media print{
      .module-bar,.breakdown-toolbar,.breakdown-foot{display:none!important}
      .breakdown-table th{font-size:9px;padding:4px}
      .breakdown-table td{font-size:10px;padding:4px}
      .breakdown-card{border:none;padding:0}
    }
    @media print{
      .sidebar,.top-bar,.content-footer,.no-print{display:none!important}
      .main-wrapper{margin-left:0!important}
      .content{padding:0!important}
      .report-form{border:none;padding:0;max-width:none}
      body{background:#fff}
    }
    @media(max-width:640px){
      .report-summary{grid-template-columns:repeat(2,1fr)}
    }
  </style>
</head>
<body>
  ${nav}
  <script>
    function toggleSidebar(){
      document.getElementById('sidebar')?.classList.toggle('open')
    }
    function openModal(id){document.getElementById(id).classList.add('open')}
    function closeModal(id){document.getElementById(id).classList.remove('open')}
    function showTab(btn, tabId, groupClass){
      document.querySelectorAll('.'+groupClass+' .tab-btn').forEach(b=>b.classList.remove('active'))
      document.querySelectorAll('.'+groupClass+' .tab-content').forEach(t=>t.classList.remove('active'))
      btn.classList.add('active')
      document.getElementById(tabId).classList.add('active')
    }
    function togglePass(id){
      const inp=document.getElementById(id)
      const icon=inp.nextElementSibling
      if(inp.type==='password'){inp.type='text';icon.className='fas fa-eye-slash pass-toggle'}
      else{inp.type='password';icon.className='fas fa-eye pass-toggle'}
    }
    function confirmDelete(url, name){
      if(confirm('Are you sure you want to delete "'+name+'"? This action cannot be undone.')){
        window.location.href=url
      }
    }
  </script>
</body>
</html>`
}

// ─── Routes ───────────────────────────────────────────────────────────────────

// Redirect root
app.get('/', (c) => {
  const { user } = getSession(c)
  return c.redirect(user ? '/dashboard' : '/login')
})

// ── Login ──
app.get('/login', (c) => {
  const { user } = getSession(c)
  if (user) return c.redirect('/dashboard')
  const err = c.req.query('error')
  const body = `
  <script>document.body.classList.add('login-body-page')</script>
  <div class="login-page">
    <div class="login-card">
      <div class="login-header">
        <div class="login-logo"><i class="fas fa-graduation-cap"></i></div>
        <div class="login-title">Kianyaga High School DBMS</div>
        <div class="login-sub">Student Database Management System</div>
      </div>
      <div class="login-body">
        <h2>Welcome Back</h2>
        <p>Sign in to access the management portal</p>
        ${err ? '<div class="alert alert-danger"><i class="fas fa-exclamation-circle"></i>Invalid username or password. Please try again.</div>' : ''}
        <form method="POST" action="/login">
          <div class="form-group">
            <label class="form-label required">Username</label>
            <input type="text" name="username" class="form-control" placeholder="Enter your username" required autocomplete="username">
          </div>
          <div class="form-group">
            <label class="form-label required">Password</label>
            <div class="pass-wrapper">
              <input type="password" name="password" id="loginPass" class="form-control" placeholder="Enter your password" required autocomplete="current-password">
              <i class="fas fa-eye pass-toggle" onclick="togglePass('loginPass')"></i>
            </div>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;justify-content:center;padding:11px;">
            <i class="fas fa-sign-in-alt"></i> Sign In
          </button>
        </form>
        <div class="login-footer-note">
          <i class="fas fa-lock" style="color:var(--teal)"></i>
          Secure access — Unauthorized use is prohibited.<br>
          &copy; ${new Date().getFullYear()} Kianyaga High School. All rights reserved.
        </div>
      </div>
    </div>
  </div>`
  return c.html(layout('Login', body, null))
})

app.post('/login', async (c) => {
  const body = await c.req.parseBody()
  const username = String(body.username || '').trim().toLowerCase()
  const password = String(body.password || '')
  const user = users.find(u => u.username.toLowerCase() === username && u.password === password && u.status === 'active')
  if (!user) return c.redirect('/login?error=1')
  setCookie(c, 'session', user.id, { httpOnly: true, path: '/', maxAge: 86400 })
  addLog(user.id, user.username, 'LOGIN', 'System')
  return c.redirect('/dashboard')
})

app.get('/logout', (c) => {
  const { user } = getSession(c)
  if (user) addLog(user.id, user.username, 'LOGOUT', 'System')
  deleteCookie(c, 'session', { path: '/' })
  return c.redirect('/login')
})

// ── Dashboard ──
app.get('/dashboard', (c) => {
  const { user } = getSession(c)
  if (!user) return c.redirect('/login')
  const totalStudents = students.length
  const activeStudents = students.filter(s => s.status === 'active').length
  const inactiveStudents = students.filter(s => s.status === 'inactive').length
  const form1 = students.filter(s => s.class === 'Grade 10').length
  const form2 = students.filter(s => s.class === 'Grade 11').length
  const form3 = students.filter(s => s.class === 'Grade 12').length
  const form4 = 0
  const recentStudents = [...students].reverse().slice(0, 5)
  const recentLogs = logs.slice(0, 8)

  const body = `
  <div class="page-header">
    <div class="page-header-left">
      <div class="breadcrumb"><i class="fas fa-home"></i> <i class="fas fa-chevron-right"></i> Dashboard</div>
      <h1>Dashboard</h1>
      <p>Welcome back, ${user.name}! Here's your school overview.</p>
    </div>
    <div>
      <a href="/students/add" class="btn btn-primary"><i class="fas fa-plus"></i> Add Student</a>
    </div>
  </div>

  <div class="stats-grid">
    <div class="stat-card">
      <div class="stat-icon blue"><i class="fas fa-users"></i></div>
      <div class="stat-info">
        <div class="stat-value">${totalStudents}</div>
        <div class="stat-label">Total Students</div>
        <div class="stat-change"><i class="fas fa-arrow-up"></i> All enrolled</div>
      </div>
    </div>
    <div class="stat-card">
      <div class="stat-icon teal"><i class="fas fa-user-check"></i></div>
      <div class="stat-info">
        <div class="stat-value">${activeStudents}</div>
        <div class="stat-label">Active Students</div>
        <div class="stat-change"><i class="fas fa-circle" style="font-size:7px"></i> ${Math.round(activeStudents/totalStudents*100)}% active</div>
      </div>
    </div>
    <div class="stat-card">
      <div class="stat-icon green"><i class="fas fa-chalkboard-teacher"></i></div>
      <div class="stat-info">
        <div class="stat-value">${users.filter(u=>u.role==='teacher').length}</div>
        <div class="stat-label">Teachers</div>
        <div class="stat-change"><i class="fas fa-circle" style="font-size:7px"></i> All active</div>
      </div>
    </div>
    <div class="stat-card">
      <div class="stat-icon orange"><i class="fas fa-file-alt"></i></div>
      <div class="stat-info">
        <div class="stat-value">${students.reduce((s,st)=>s+st.documents.length,0)}</div>
        <div class="stat-label">Documents Filed</div>
        <div class="stat-change"><i class="fas fa-folder"></i> In system</div>
      </div>
    </div>
  </div>

  <div class="grid-2" style="margin-bottom:24px">
    <div class="card">
      <div class="card-header">
        <h3><i class="fas fa-chart-pie" style="color:var(--primary);margin-right:8px"></i>Students by Form</h3>
      </div>
      <div class="card-body">
        ${[['Grade 10',form1,'blue'],['Grade 11',form2,'teal'],['Grade 12',form3,'green']].map(([f,c,col])=>`
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
            <div style="font-size:12px;color:var(--gray-600);width:55px;font-weight:500">${f}</div>
            <div style="flex:1;height:10px;background:var(--gray-100);border-radius:5px;overflow:hidden">
              <div style="height:100%;width:${totalStudents?Math.round((c as number)/totalStudents*100):0}%;background:var(--${col==='blue'?'primary':col==='teal'?'teal':col==='green'?'success':'warning'});border-radius:5px;transition:width .5s"></div>
            </div>
            <div style="font-size:13px;font-weight:700;color:var(--gray-800);width:24px;text-align:right">${c}</div>
          </div>`).join('')}
        <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--gray-100)">
          <div style="background:var(--gray-50);border-radius:8px;padding:10px;text-align:center">
            <div style="font-size:18px;font-weight:700;color:var(--primary)">${students.filter(s=>s.gender==='Male').length}</div>
            <div style="font-size:11px;color:var(--gray-500)">All Male Students</div>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3><i class="fas fa-history" style="color:var(--teal);margin-right:8px"></i>Recent Activity</h3>
        ${user.role==='admin'?'<a href="/logs" class="btn btn-sm btn-outline">View All</a>':''}
      </div>
      <div class="card-body" style="padding:0">
        ${recentLogs.map(l=>`
          <div style="display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid var(--gray-100)">
            <div style="width:36px;height:36px;border-radius:8px;background:var(--gray-100);display:flex;align-items:center;justify-content:center;flex-shrink:0">
              <i class="fas ${l.action==='LOGIN'||l.action==='LOGOUT'?'fa-sign-in-alt':l.action.includes('ADD')?'fa-plus-circle':l.action.includes('DELETE')?'fa-trash':'fa-edit'}" style="color:var(--gray-500);font-size:13px"></i>
            </div>
            <div style="flex:1;min-width:0">
              <div style="font-size:12.5px;font-weight:500;color:var(--gray-700)">${l.userName} — <span class="badge ${actionBadge(l.action)}">${l.action}</span></div>
              <div style="font-size:11.5px;color:var(--gray-400);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${l.target}</div>
            </div>
            <div style="font-size:11px;color:var(--gray-400);white-space:nowrap">${timeAgo(l.timestamp)}</div>
          </div>`).join('')}
      </div>
    </div>
  </div>

  <div class="card">
    <div class="card-header">
      <h3><i class="fas fa-user-graduate" style="color:var(--primary);margin-right:8px"></i>Recently Added Students</h3>
      <a href="/students" class="btn btn-sm btn-outline">View All</a>
    </div>
    <div class="table-wrapper">
      <table>
        <thead><tr><th>Student</th><th>Adm. No.</th><th>Class</th><th>Stream</th><th>Status</th><th>Enrolled</th><th>Actions</th></tr></thead>
        <tbody>
          ${recentStudents.map(s=>`
            <tr>
              <td><div class="student-cell">
                <div class="student-avatar">${s.firstName[0]}${s.lastName[0]}</div>
                <div><div class="student-name">${s.firstName} ${s.lastName}</div><div class="student-id">${s.admissionNo}</div></div>
              </div></td>
              <td><code style="font-size:12px;background:var(--gray-100);padding:2px 6px;border-radius:4px">${s.admissionNo}</code></td>
              <td><span style="font-weight:500">${s.class}</span></td>
              <td>${s.stream}</td>
              <td><span class="badge badge-${s.status==='active'?'success':s.status==='inactive'?'warning':s.status==='graduated'?'info':'secondary'}"><span class="status-dot ${s.status}"></span>${s.status}</span></td>
              <td style="font-size:12px;color:var(--gray-500)">${s.enrolledDate}</td>
              <td><div class="actions-cell">
                <a href="/students/${s.id}" class="btn btn-icon view" title="View"><i class="fas fa-eye"></i></a>
                ${user.role==='admin'?`<a href="/students/${s.id}/edit" class="btn btn-icon edit" title="Edit"><i class="fas fa-edit"></i></a>`:''}
              </div></td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`
  return c.html(layout('Dashboard', body, user, 'dashboard'))
})

// ── Students List ──
app.get('/students', (c) => {
  const { user } = getSession(c)
  if (!user) return c.redirect('/login')
  const q = c.req.query('q') || ''
  const filterClass = c.req.query('class') || ''
  const filterStatus = c.req.query('status') || ''
  let filtered = students
  if (q) filtered = filtered.filter(s =>
    `${s.firstName} ${s.lastName} ${s.admissionNo} ${s.guardianName}`.toLowerCase().includes(q.toLowerCase()))
  if (filterClass) filtered = filtered.filter(s => s.class === filterClass)
  if (filterStatus) filtered = filtered.filter(s => s.status === filterStatus)

  const body = `
  <div class="page-header">
    <div class="page-header-left">
      <div class="breadcrumb"><a href="/dashboard"><i class="fas fa-home"></i></a> <i class="fas fa-chevron-right"></i> Students</div>
      <h1>Student Records</h1>
      <p>${filtered.length} student${filtered.length!==1?'s':''} found${q?` for "${q}"`:''}</p>
    </div>
    ${user.role==='admin'?`<a href="/students/add" class="btn btn-primary"><i class="fas fa-user-plus"></i> Add Student</a>`:''}
  </div>

  <div class="card">
    <div class="card-body" style="padding-bottom:0">
      <form method="GET" action="/students">
        <div class="filter-bar">
          <div class="form-group flex-1" style="min-width:200px">
            <label>Search</label>
            <div class="search-bar">
              <i class="fas fa-search"></i>
              <input type="text" name="q" class="form-control" placeholder="Name, admission no., guardian..." value="${q}">
            </div>
          </div>
          <div class="form-group">
            <label>Class</label>
            <select name="class" class="form-control">
              <option value="">All Classes</option>
              ${['Grade 10','Grade 11','Grade 12'].map(c=>`<option ${filterClass===c?'selected':''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Status</label>
            <select name="status" class="form-control">
              <option value="">All Status</option>
              ${['active','inactive','graduated','transferred'].map(s=>`<option ${filterStatus===s?'selected':''}>${s}</option>`).join('')}
            </select>
          </div>
          <div class="form-group" style="display:flex;gap:8px;align-items:flex-end">
            <button type="submit" class="btn btn-primary"><i class="fas fa-filter"></i> Filter</button>
            <a href="/students" class="btn btn-outline"><i class="fas fa-times"></i> Clear</a>
          </div>
        </div>
      </form>
    </div>
    <div class="table-wrapper">
      ${filtered.length===0?`<div class="empty-state"><i class="fas fa-user-graduate"></i><p>No students found matching your criteria.</p></div>`:`
      <table>
        <thead><tr><th>Student</th><th>Adm. No.</th><th>Class/Stream</th><th>Guardian</th><th>Status</th><th>Documents</th><th>Actions</th></tr></thead>
        <tbody>
          ${filtered.map(s=>`
            <tr>
              <td><div class="student-cell">
                <div class="student-avatar">${s.firstName[0]}${s.lastName[0]}</div>
                <div><div class="student-name">${s.firstName} ${s.lastName}</div><div class="student-id">DOB: ${s.dob}</div></div>
              </div></td>
              <td><code style="font-size:12px;background:var(--gray-100);padding:2px 6px;border-radius:4px">${s.admissionNo}</code></td>
              <td><span style="font-weight:500">${s.class}</span> <span class="text-muted">·</span> ${s.stream}</td>
              <td><div style="font-size:13px">${s.guardianName}</div><div style="font-size:11px;color:var(--gray-400)">${s.guardianPhone}</div></td>
              <td><span class="badge badge-${s.status==='active'?'success':s.status==='inactive'?'warning':s.status==='graduated'?'info':'secondary'}"><span class="status-dot ${s.status}"></span>${s.status}</span></td>
              <td><span class="badge badge-secondary"><i class="fas fa-file"></i> ${s.documents.length}</span></td>
              <td><div class="actions-cell">
                <a href="/students/${s.id}" class="btn btn-icon view" title="View"><i class="fas fa-eye"></i></a>
                ${user.role==='admin'?`
                  <a href="/students/${s.id}/edit" class="btn btn-icon edit" title="Edit"><i class="fas fa-edit"></i></a>
                  <button onclick="confirmDelete('/students/${s.id}/delete','${s.firstName} ${s.lastName}')" class="btn btn-icon delete" title="Delete"><i class="fas fa-trash"></i></button>
                `:''}
              </div></td>
            </tr>`).join('')}
        </tbody>
      </table>`}
    </div>
  </div>`
  return c.html(layout('Students', body, user, 'students'))
})

// ── Add Student ──
app.get('/students/add', (c) => {
  const { user } = getSession(c)
  if (!user || user.role !== 'admin') return c.redirect('/dashboard')
  const err = c.req.query('error')
  const body = `
  <div class="page-header">
    <div class="page-header-left">
      <div class="breadcrumb"><a href="/dashboard">Home</a> <i class="fas fa-chevron-right"></i> <a href="/students">Students</a> <i class="fas fa-chevron-right"></i> Add</div>
      <h1>Add New Student</h1>
    </div>
  </div>
  ${err?'<div class="alert alert-danger"><i class="fas fa-exclamation-circle"></i>Please fill in all required fields.</div>':''}
  <form method="POST" action="/students/add">
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><h3><i class="fas fa-user" style="color:var(--primary);margin-right:8px"></i>Personal Information</h3></div>
        <div class="card-body">
          <div class="form-row">
            <div class="form-group"><label class="form-label required">First Name</label><input type="text" name="firstName" class="form-control" required placeholder="e.g. Alice"></div>
            <div class="form-group"><label class="form-label required">Last Name</label><input type="text" name="lastName" class="form-control" required placeholder="e.g. Muthoni"></div>
          </div>
          <div class="form-group"><label class="form-label required">Date of Birth</label><input type="date" name="dob" class="form-control" required></div>
          <input type="hidden" name="gender" value="Male">
          <div class="form-group"><label class="form-label">Address</label><input type="text" name="address" class="form-control" placeholder="e.g. P.O Box 123, Kirinyaga"></div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h3><i class="fas fa-school" style="color:var(--teal);margin-right:8px"></i>Academic Information</h3></div>
        <div class="card-body">
          <div class="form-row">
            <div class="form-group"><label class="form-label required">Admission No.</label><input type="text" name="admissionNo" class="form-control" required placeholder="KHS/2025/001"></div>
            <div class="form-group"><label class="form-label required">Enrollment Date</label><input type="date" name="enrolledDate" class="form-control" required></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label required">Class</label>
              <select name="class" class="form-control" required>
                <option value="">Select class</option>
                <option>Grade 10</option><option>Grade 11</option><option>Grade 12</option>
              </select>
            </div>
            <div class="form-group"><label class="form-label required">Stream</label>
              <select name="stream" class="form-control" required>
                <option value="">Select stream</option>
                <option>North</option><option>South</option><option>East</option><option>West</option>
              </select>
            </div>
          </div>
          <div class="form-group"><label class="form-label">Status</label>
            <select name="status" class="form-control">
              <option value="active">Active</option><option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>
    </div>
    <div class="card mt-4">
      <div class="card-header"><h3><i class="fas fa-users" style="color:var(--primary);margin-right:8px"></i>Guardian / Parent Information</h3></div>
      <div class="card-body">
        <div class="form-row three">
          <div class="form-group"><label class="form-label required">Guardian Name</label><input type="text" name="guardianName" class="form-control" required placeholder="Full name"></div>
          <div class="form-group"><label class="form-label required">Phone Number</label><input type="tel" name="guardianPhone" class="form-control" required placeholder="07XXXXXXXX"></div>
          <div class="form-group"><label class="form-label">Email Address</label><input type="email" name="guardianEmail" class="form-control" placeholder="email@example.com"></div>
        </div>
      </div>
    </div>
    <div class="card mt-4">
      <div class="card-header"><h3><i class="fas fa-sticky-note" style="color:var(--warning);margin-right:8px"></i>Additional Notes</h3></div>
      <div class="card-body">
        <div class="form-group"><label class="form-label">Notes</label><textarea name="notes" class="form-control" rows="3" placeholder="Any additional information about the student..."></textarea></div>
      </div>
    </div>
    <div style="display:flex;gap:10px;margin-top:20px">
      <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Save Student</button>
      <a href="/students" class="btn btn-outline"><i class="fas fa-times"></i> Cancel</a>
    </div>
  </form>`
  return c.html(layout('Add Student', body, user, 'students'))
})

app.post('/students/add', async (c) => {
  const { user } = getSession(c)
  if (!user || user.role !== 'admin') return c.redirect('/dashboard')
  const body = await c.req.parseBody()
  const required = ['firstName','lastName','dob','gender','admissionNo','enrolledDate','class','stream','guardianName','guardianPhone']
  if (required.some(f => !body[f])) return c.redirect('/students/add?error=1')
  const s: Student = {
    id: `s${idCounter.student++}`,
    admissionNo: String(body.admissionNo), firstName: String(body.firstName), lastName: String(body.lastName),
    dob: String(body.dob), gender: String(body.gender), class: String(body.class), stream: String(body.stream),
    guardianName: String(body.guardianName), guardianPhone: String(body.guardianPhone),
    guardianEmail: String(body.guardianEmail||''), address: String(body.address||''),
    enrolledDate: String(body.enrolledDate), status: (body.status as any) || 'active',
    photo: '', subjects: [], grades: [], documents: [], notes: String(body.notes||'')
  }
  students.unshift(s)
  addLog(user.id, user.username, 'ADD_STUDENT', `${s.firstName} ${s.lastName} (${s.admissionNo})`)
  return c.redirect('/students/' + s.id)
})

// ── Student Detail ──
app.get('/students/:id', (c) => {
  const { user } = getSession(c)
  if (!user) return c.redirect('/login')
  const s = students.find(st => st.id === c.req.param('id'))
  if (!s) return c.redirect('/students')
  addLog(user.id, user.username, 'VIEW_STUDENT', `${s.firstName} ${s.lastName}`)

  const body = `
  <a href="/students" class="back-link"><i class="fas fa-arrow-left"></i> Back to Students</a>
  <div class="detail-hero">
    <div class="detail-avatar">${s.firstName[0]}${s.lastName[0]}</div>
    <div style="flex:1">
      <div class="detail-name">${s.firstName} ${s.lastName}</div>
      <div class="detail-meta">
        <span><i class="fas fa-id-card"></i> ${s.admissionNo}</span>
        <span><i class="fas fa-graduation-cap"></i> ${s.class} — ${s.stream}</span>
        <span><i class="fas fa-mars"></i> Male</span>
        <span><i class="fas fa-calendar"></i> Enrolled: ${s.enrolledDate}</span>
      </div>
      <div style="margin-top:8px">
        <span class="badge badge-${s.status==='active'?'success':s.status==='inactive'?'warning':'info'}" style="font-size:12px"><span class="status-dot ${s.status}"></span>${s.status.toUpperCase()}</span>
      </div>
    </div>
    ${user.role==='admin'?`<div style="display:flex;gap:8px">
      <a href="/students/${s.id}/edit" class="btn btn-outline" style="color:#fff;border-color:rgba(255,255,255,.3)"><i class="fas fa-edit"></i> Edit</a>
      <button onclick="confirmDelete('/students/${s.id}/delete','${s.firstName} ${s.lastName}')" class="btn btn-danger"><i class="fas fa-trash"></i> Delete</button>
    </div>`:''}
  </div>

  <div class="tabs" id="student-tabs" style="--gclass:student-tabs-group">
    <button class="tab-btn active student-tabs-group" onclick="showTab(this,'tab-info','student-tabs-group')"><i class="fas fa-user"></i> Personal Info</button>
    <button class="tab-btn student-tabs-group" onclick="showTab(this,'tab-grades','student-tabs-group')"><i class="fas fa-star"></i> Academic</button>
    <button class="tab-btn student-tabs-group" onclick="showTab(this,'tab-docs','student-tabs-group')"><i class="fas fa-folder"></i> Documents (${s.documents.length})</button>
    <button class="tab-btn student-tabs-group" onclick="showTab(this,'tab-notes','student-tabs-group')"><i class="fas fa-sticky-note"></i> Notes</button>
  </div>

  <div id="tab-info" class="tab-content active">
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><h3>Personal Details</h3></div>
        <div class="card-body">
          <div class="info-grid">
            <div class="info-item"><label>First Name</label><p>${s.firstName}</p></div>
            <div class="info-item"><label>Last Name</label><p>${s.lastName}</p></div>
            <div class="info-item"><label>Date of Birth</label><p>${s.dob}</p></div>
            <div class="info-item"><label>Gender</label><p>Male</p></div>
            <div class="info-item" style="grid-column:1/-1"><label>Address</label><p>${s.address||'—'}</p></div>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h3>Guardian Information</h3></div>
        <div class="card-body">
          <div class="info-grid">
            <div class="info-item" style="grid-column:1/-1"><label>Guardian Name</label><p>${s.guardianName}</p></div>
            <div class="info-item"><label>Phone Number</label><p><a href="tel:${s.guardianPhone}" class="text-primary">${s.guardianPhone}</a></p></div>
            <div class="info-item"><label>Email</label><p>${s.guardianEmail?`<a href="mailto:${s.guardianEmail}" class="text-primary">${s.guardianEmail}</a>`:'—'}</p></div>
          </div>
        </div>
      </div>
    </div>
    <div class="card mt-4">
      <div class="card-header"><h3>Academic Information</h3></div>
      <div class="card-body">
        <div class="info-grid">
          <div class="info-item"><label>Admission Number</label><p><code>${s.admissionNo}</code></p></div>
          <div class="info-item"><label>Class</label><p>${s.class}</p></div>
          <div class="info-item"><label>Stream</label><p>${s.stream}</p></div>
          <div class="info-item"><label>Enrollment Date</label><p>${s.enrolledDate}</p></div>
          <div class="info-item"><label>Status</label><p><span class="badge badge-${s.status==='active'?'success':s.status==='inactive'?'warning':'info'}">${s.status}</span></p></div>
        </div>
        <hr class="section-divider">
        <div><label class="form-label" style="margin-bottom:8px">Enrolled Subjects</label>
          <div>${s.subjects.length?s.subjects.map(sub=>`<span class="tag"><i class="fas fa-book" style="font-size:10px"></i>${sub}</span>`).join(''):'<span class="text-muted">No subjects assigned yet.</span>'}</div>
        </div>
      </div>
    </div>
  </div>

  <div id="tab-grades" class="tab-content">
    <div class="card">
      <div class="card-header"><h3>Academic Results</h3><span class="badge badge-primary">${s.grades.length} records</span></div>
      ${s.grades.length===0?`<div class="empty-state"><i class="fas fa-star"></i><p>No grades recorded yet.</p></div>`:`
      <div class="table-wrapper">
        <table class="grade-table">
          <thead><tr><th>Subject</th><th>Grade</th><th>Year</th><th>Remarks</th></tr></thead>
          <tbody>
            ${s.grades.map(g=>`
              <tr>
                <td style="font-weight:500">${g.subject}</td>
                <td><span class="badge badge-${g.grade.startsWith('A')?'success':g.grade.startsWith('B')?'info':g.grade.startsWith('C')?'warning':'danger'}">${g.grade}</span></td>
                <td>${g.year}</td>
                <td class="text-muted">${g.grade.startsWith('A')?'Excellent':g.grade.startsWith('B')?'Good':g.grade.startsWith('C')?'Average':'Needs Improvement'}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`}
    </div>
  </div>

  <div id="tab-docs" class="tab-content">
    <div class="card">
      <div class="card-header">
        <h3>Student Documents</h3>
        ${user.role==='admin'?`<button onclick="openModal('uploadModal')" class="btn btn-teal btn-sm"><i class="fas fa-upload"></i> Upload Doc</button>`:''}
      </div>
      <div class="card-body">
        ${s.documents.length===0?`<div class="empty-state" style="padding:32px"><i class="fas fa-folder-open"></i><p>No documents uploaded yet.</p></div>`:''}
        ${s.documents.map(d=>`
          <div class="doc-item">
            <div class="doc-icon"><i class="fas fa-file-pdf"></i></div>
            <div class="doc-info">
              <div class="doc-name">${d.name}</div>
              <div class="doc-meta">Uploaded by ${d.uploadedBy} on ${d.uploadedAt} · ${d.type}</div>
            </div>
            <div style="display:flex;gap:6px">
              <button onclick="window.print()" class="btn btn-sm btn-outline"><i class="fas fa-print"></i> Print</button>
              ${user.role==='admin'?`<a href="/students/${s.id}/doc-delete/${encodeURIComponent(d.name)}" class="btn btn-sm btn-danger" onclick="return confirm('Delete this document?')"><i class="fas fa-trash"></i></a>`:''}
            </div>
          </div>`).join('')}
      </div>
    </div>
  </div>

  <div id="tab-notes" class="tab-content">
    <div class="card">
      <div class="card-header"><h3>Student Notes</h3>${user.role==='admin'?`<a href="/students/${s.id}/edit" class="btn btn-sm btn-outline"><i class="fas fa-edit"></i> Edit Notes</a>`:''}
      </div>
      <div class="card-body">
        <p style="white-space:pre-wrap;font-size:14px;line-height:1.6;color:var(--gray-700)">${s.notes||'No notes available for this student.'}</p>
      </div>
    </div>
  </div>

  <!-- Upload Document Modal -->
  <div class="modal-overlay" id="uploadModal">
    <div class="modal">
      <div class="modal-header">
        <h3><i class="fas fa-upload" style="color:var(--teal);margin-right:8px"></i>Upload Document</h3>
        <button class="modal-close" onclick="closeModal('uploadModal')"><i class="fas fa-times"></i></button>
      </div>
      <form method="POST" action="/students/${s.id}/upload-doc">
        <div class="modal-body">
          <div class="form-group"><label class="form-label required">Document Name</label><input type="text" name="docName" class="form-control" required placeholder="e.g. Birth Certificate, Medical Report"></div>
          <div class="form-group"><label class="form-label">Document Type</label>
            <select name="docType" class="form-control">
              <option>PDF</option><option>Image</option><option>Word</option><option>Other</option>
            </select>
          </div>
          <div class="form-group"><label class="form-label">File (Simulation)</label>
            <input type="text" name="docFile" class="form-control" placeholder="File upload simulated — enter filename">
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline" onclick="closeModal('uploadModal')">Cancel</button>
          <button type="submit" class="btn btn-teal"><i class="fas fa-upload"></i> Upload</button>
        </div>
      </form>
    </div>
  </div>`
  return c.html(layout(`${s.firstName} ${s.lastName}`, body, user, 'students'))
})

// ── Edit Student ──
app.get('/students/:id/edit', (c) => {
  const { user } = getSession(c)
  if (!user || user.role !== 'admin') return c.redirect('/dashboard')
  const s = students.find(st => st.id === c.req.param('id'))
  if (!s) return c.redirect('/students')
  const body = `
  <div class="page-header">
    <div class="page-header-left">
      <div class="breadcrumb"><a href="/dashboard">Home</a> <i class="fas fa-chevron-right"></i> <a href="/students">Students</a> <i class="fas fa-chevron-right"></i> <a href="/students/${s.id}">${s.firstName} ${s.lastName}</a> <i class="fas fa-chevron-right"></i> Edit</div>
      <h1>Edit Student</h1>
    </div>
  </div>
  <form method="POST" action="/students/${s.id}/edit">
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><h3><i class="fas fa-user" style="color:var(--primary);margin-right:8px"></i>Personal Information</h3></div>
        <div class="card-body">
          <div class="form-row">
            <div class="form-group"><label class="form-label required">First Name</label><input type="text" name="firstName" class="form-control" value="${s.firstName}" required></div>
            <div class="form-group"><label class="form-label required">Last Name</label><input type="text" name="lastName" class="form-control" value="${s.lastName}" required></div>
          </div>
          <div class="form-group"><label class="form-label required">Date of Birth</label><input type="date" name="dob" class="form-control" value="${s.dob}" required></div>
          <input type="hidden" name="gender" value="Male">
          <div class="form-group"><label class="form-label">Address</label><input type="text" name="address" class="form-control" value="${s.address}"></div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h3><i class="fas fa-school" style="color:var(--teal);margin-right:8px"></i>Academic Information</h3></div>
        <div class="card-body">
          <div class="form-row">
            <div class="form-group"><label class="form-label required">Admission No.</label><input type="text" name="admissionNo" class="form-control" value="${s.admissionNo}" required></div>
            <div class="form-group"><label class="form-label required">Enrollment Date</label><input type="date" name="enrolledDate" class="form-control" value="${s.enrolledDate}" required></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label required">Class</label>
              <select name="class" class="form-control" required>
                ${['Grade 10','Grade 11','Grade 12'].map(f=>`<option ${s.class===f?'selected':''}>${f}</option>`).join('')}
              </select>
            </div>
            <div class="form-group"><label class="form-label required">Stream</label>
              <select name="stream" class="form-control" required>
                ${['North','South','East','West'].map(st=>`<option ${s.stream===st?'selected':''}>${st}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group"><label class="form-label">Status</label>
            <select name="status" class="form-control">
              ${['active','inactive','graduated','transferred'].map(st=>`<option ${s.status===st?'selected':''}>${st}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>
    </div>
    <div class="card mt-4">
      <div class="card-header"><h3><i class="fas fa-users" style="color:var(--primary);margin-right:8px"></i>Guardian Information</h3></div>
      <div class="card-body">
        <div class="form-row three">
          <div class="form-group"><label class="form-label required">Guardian Name</label><input type="text" name="guardianName" class="form-control" value="${s.guardianName}" required></div>
          <div class="form-group"><label class="form-label required">Phone</label><input type="tel" name="guardianPhone" class="form-control" value="${s.guardianPhone}" required></div>
          <div class="form-group"><label class="form-label">Email</label><input type="email" name="guardianEmail" class="form-control" value="${s.guardianEmail}"></div>
        </div>
      </div>
    </div>
    <div class="card mt-4">
      <div class="card-header"><h3><i class="fas fa-sticky-note" style="color:var(--warning);margin-right:8px"></i>Notes</h3></div>
      <div class="card-body">
        <div class="form-group"><textarea name="notes" class="form-control" rows="3">${s.notes}</textarea></div>
      </div>
    </div>
    <div style="display:flex;gap:10px;margin-top:20px">
      <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Update Student</button>
      <a href="/students/${s.id}" class="btn btn-outline"><i class="fas fa-times"></i> Cancel</a>
    </div>
  </form>`
  return c.html(layout(`Edit — ${s.firstName} ${s.lastName}`, body, user, 'students'))
})

app.post('/students/:id/edit', async (c) => {
  const { user } = getSession(c)
  if (!user || user.role !== 'admin') return c.redirect('/dashboard')
  const s = students.find(st => st.id === c.req.param('id'))
  if (!s) return c.redirect('/students')
  const body = await c.req.parseBody()
  Object.assign(s, {
    firstName: String(body.firstName||s.firstName), lastName: String(body.lastName||s.lastName),
    dob: String(body.dob||s.dob), gender: String(body.gender||s.gender),
    address: String(body.address||''), admissionNo: String(body.admissionNo||s.admissionNo),
    enrolledDate: String(body.enrolledDate||s.enrolledDate), class: String(body.class||s.class),
    stream: String(body.stream||s.stream), status: (body.status as any)||s.status,
    guardianName: String(body.guardianName||s.guardianName), guardianPhone: String(body.guardianPhone||s.guardianPhone),
    guardianEmail: String(body.guardianEmail||''), notes: String(body.notes||'')
  })
  addLog(user.id, user.username, 'EDIT_STUDENT', `${s.firstName} ${s.lastName} (${s.admissionNo})`)
  return c.redirect('/students/' + s.id)
})

// ── Delete Student ──
app.get('/students/:id/delete', (c) => {
  const { user } = getSession(c)
  if (!user || user.role !== 'admin') return c.redirect('/dashboard')
  const idx = students.findIndex(s => s.id === c.req.param('id'))
  if (idx !== -1) {
    const s = students[idx]
    addLog(user.id, user.username, 'DELETE_STUDENT', `${s.firstName} ${s.lastName} (${s.admissionNo})`)
    students.splice(idx, 1)
  }
  return c.redirect('/students')
})

// ── Upload Doc ──
app.post('/students/:id/upload-doc', async (c) => {
  const { user } = getSession(c)
  if (!user || user.role !== 'admin') return c.redirect('/dashboard')
  const s = students.find(st => st.id === c.req.param('id'))
  if (!s) return c.redirect('/students')
  const body = await c.req.parseBody()
  s.documents.push({
    name: String(body.docName||'Document'),
    type: String(body.docType||'PDF'),
    uploadedAt: new Date().toISOString().split('T')[0],
    uploadedBy: user.username
  })
  addLog(user.id, user.username, 'UPLOAD_DOC', `${body.docName} for ${s.firstName} ${s.lastName}`)
  return c.redirect(`/students/${s.id}`)
})

// ── Delete Doc ──
app.get('/students/:id/doc-delete/:name', (c) => {
  const { user } = getSession(c)
  if (!user || user.role !== 'admin') return c.redirect('/dashboard')
  const s = students.find(st => st.id === c.req.param('id'))
  if (s) {
    const name = decodeURIComponent(c.req.param('name'))
    s.documents = s.documents.filter(d => d.name !== name)
    addLog(user.id, user.username, 'DELETE_DOC', `${name} from ${s.firstName} ${s.lastName}`)
  }
  return c.redirect(`/students/${s?.id}`)
})

// ── Search ──
app.get('/search', (c) => {
  const { user } = getSession(c)
  if (!user) return c.redirect('/login')
  const q = c.req.query('q') || ''
  const filterClass = c.req.query('class') || ''
  const filterStatus = c.req.query('status') || ''
  const filterStream = c.req.query('stream') || ''

  let results = students
  if (q) results = results.filter(s =>
    [s.firstName, s.lastName, s.admissionNo, s.guardianName, s.guardianPhone, s.address, s.notes]
      .join(' ').toLowerCase().includes(q.toLowerCase()))
  if (filterClass) results = results.filter(s => s.class === filterClass)
  if (filterStatus) results = results.filter(s => s.status === filterStatus)
  if (filterStream) results = results.filter(s => s.stream === filterStream)
  const searched = q || filterClass || filterStatus || filterStream

  const body = `
  <div class="page-header">
    <div class="page-header-left">
      <div class="breadcrumb"><a href="/dashboard">Home</a> <i class="fas fa-chevron-right"></i> Search</div>
      <h1>Search & Filter</h1>
      <p>Find students using advanced filters and keyword search.</p>
    </div>
  </div>

  <div class="card" style="margin-bottom:20px">
    <div class="card-body">
      <form method="GET" action="/search">
        <div style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-bottom:16px">
          <div class="flex-1" style="min-width:250px">
            <label class="form-label">Keyword Search</label>
            <div class="search-bar">
              <i class="fas fa-search"></i>
              <input type="text" name="q" class="form-control" placeholder="Search by name, admission no., guardian, address..." value="${q}" style="font-size:15px;padding:11px 13px 11px 36px">
            </div>
          </div>
          <button type="submit" class="btn btn-primary" style="padding:10px 24px"><i class="fas fa-search"></i> Search</button>
          <a href="/search" class="btn btn-outline" style="padding:10px 16px"><i class="fas fa-refresh"></i> Reset</a>
        </div>
        <hr class="section-divider" style="margin:12px 0">
        <div style="font-size:12px;color:var(--gray-500);font-weight:600;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px"><i class="fas fa-sliders-h" style="margin-right:6px"></i>Advanced Filters</div>
        <div class="filter-bar">
          <div class="form-group">
            <label>Class</label>
            <select name="class" class="form-control">
              <option value="">All Classes</option>
              ${['Grade 10','Grade 11','Grade 12'].map(cl=>`<option ${filterClass===cl?'selected':''}>${cl}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Stream</label>
            <select name="stream" class="form-control">
              <option value="">All Streams</option>
              ${['North','South','East','West'].map(st=>`<option ${filterStream===st?'selected':''}>${st}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Status</label>
            <select name="status" class="form-control">
              <option value="">All Status</option>
              ${['active','inactive','graduated','transferred'].map(s=>`<option ${filterStatus===s?'selected':''}>${s}</option>`).join('')}
            </select>
          </div>
        </div>
      </form>
    </div>
  </div>

  ${searched?`
  <div class="card">
    <div class="card-header">
      <h3><i class="fas fa-list-ul" style="color:var(--primary);margin-right:8px"></i>Search Results</h3>
      <span class="badge badge-primary">${results.length} result${results.length!==1?'s':''}</span>
    </div>
    ${results.length===0?`<div class="empty-state"><i class="fas fa-search"></i><p>No students found. Try different keywords or filters.</p></div>`:`
    <div class="table-wrapper">
      <table>
        <thead><tr><th>Student</th><th>Adm. No.</th><th>Class</th><th>Stream</th><th>Status</th><th>Guardian</th><th>Actions</th></tr></thead>
        <tbody>
          ${results.map(s=>`
            <tr>
              <td><div class="student-cell">
                <div class="student-avatar">${s.firstName[0]}${s.lastName[0]}</div>
                <div><div class="student-name">${s.firstName} ${s.lastName}</div><div class="student-id">DOB: ${s.dob}</div></div>
              </div></td>
              <td><code style="font-size:12px;background:var(--gray-100);padding:2px 6px;border-radius:4px">${s.admissionNo}</code></td>
              <td>${s.class}</td>
              <td>${s.stream}</td>
              <td><span class="badge badge-${s.status==='active'?'success':s.status==='inactive'?'warning':'info'}"><span class="status-dot ${s.status}"></span>${s.status}</span></td>
              <td><div style="font-size:13px">${s.guardianName}</div><div style="font-size:11px;color:var(--gray-400)">${s.guardianPhone}</div></td>
              <td><div class="actions-cell">
                <a href="/students/${s.id}" class="btn btn-icon view"><i class="fas fa-eye"></i></a>
                ${user.role==='admin'?`<a href="/students/${s.id}/edit" class="btn btn-icon edit"><i class="fas fa-edit"></i></a>`:''}
              </div></td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`}
  </div>`:
  `<div class="card"><div class="card-body" style="text-align:center;padding:48px 20px">
    <i class="fas fa-search" style="font-size:48px;color:var(--gray-300);margin-bottom:16px;display:block"></i>
    <h3 style="color:var(--gray-600);margin-bottom:8px">Search Students</h3>
    <p style="color:var(--gray-400);font-size:14px">Enter a keyword above or apply filters to find students.</p>
    <div style="display:flex;gap:12px;justify-content:center;margin-top:20px;flex-wrap:wrap">
      ${['Grade 10','Grade 11','Grade 12'].map(f=>`<a href="/search?class=${encodeURIComponent(f)}" class="btn btn-outline btn-sm"><i class="fas fa-users"></i> ${f}</a>`).join('')}
    </div>
  </div></div>`}`
  return c.html(layout('Search', body, user, 'search'))
})

// ── Documents Hub ──
app.get('/documents', (c) => {
  const { user } = getSession(c)
  if (!user) return c.redirect('/login')
  const allDocs = students.flatMap(s => s.documents.map(d => ({ ...d, student: s })))
  const q = c.req.query('q') || ''
  const filtered = q ? allDocs.filter(d => `${d.name} ${d.student.firstName} ${d.student.lastName}`.toLowerCase().includes(q.toLowerCase())) : allDocs
  const body = `
  <div class="page-header">
    <div class="page-header-left">
      <div class="breadcrumb"><a href="/dashboard">Home</a> <i class="fas fa-chevron-right"></i> Documents</div>
      <h1>Document Management</h1>
      <p>${filtered.length} document${filtered.length!==1?'s':''} in the system</p>
    </div>
  </div>

  <div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
    <div class="stat-card"><div class="stat-icon blue"><i class="fas fa-file-alt"></i></div><div class="stat-info"><div class="stat-value">${allDocs.length}</div><div class="stat-label">Total Documents</div></div></div>
    <div class="stat-card"><div class="stat-icon teal"><i class="fas fa-file-pdf"></i></div><div class="stat-info"><div class="stat-value">${allDocs.filter(d=>d.type==='PDF').length}</div><div class="stat-label">PDF Files</div></div></div>
    <div class="stat-card"><div class="stat-icon green"><i class="fas fa-user-graduate"></i></div><div class="stat-info"><div class="stat-value">${new Set(allDocs.map(d=>d.student.id)).size}</div><div class="stat-label">Students With Docs</div></div></div>
    <div class="stat-card"><div class="stat-icon orange"><i class="fas fa-user-slash"></i></div><div class="stat-info"><div class="stat-value">${students.filter(s=>s.documents.length===0).length}</div><div class="stat-label">Without Documents</div></div></div>
  </div>

  <div class="card">
    <div class="card-header">
      <h3><i class="fas fa-folder-open" style="color:var(--teal);margin-right:8px"></i>All Documents</h3>
      <form method="GET" action="/documents" style="display:flex;gap:8px">
        <div class="search-bar"><i class="fas fa-search"></i><input type="text" name="q" class="form-control" placeholder="Search documents..." value="${q}"></div>
        <button type="submit" class="btn btn-primary btn-sm"><i class="fas fa-search"></i></button>
        ${q?`<a href="/documents" class="btn btn-outline btn-sm"><i class="fas fa-times"></i></a>`:''}
      </form>
    </div>
    ${filtered.length===0?`<div class="empty-state"><i class="fas fa-folder-open"></i><p>No documents found.</p></div>`:`
    <div class="table-wrapper">
      <table>
        <thead><tr><th>Document</th><th>Student</th><th>Type</th><th>Uploaded By</th><th>Upload Date</th><th>Actions</th></tr></thead>
        <tbody>
          ${filtered.map(d=>`
            <tr>
              <td><div style="display:flex;align-items:center;gap:10px">
                <div class="doc-icon"><i class="fas fa-file-${d.type==='PDF'?'pdf':d.type==='Image'?'image':d.type==='Word'?'word':'alt'}"></i></div>
                <div style="font-weight:500;font-size:13.5px">${d.name}</div>
              </div></td>
              <td><a href="/students/${d.student.id}" class="text-primary" style="font-weight:500">${d.student.firstName} ${d.student.lastName}</a>
                <div style="font-size:11px;color:var(--gray-400)">${d.student.admissionNo}</div></td>
              <td><span class="badge badge-${d.type==='PDF'?'danger':d.type==='Image'?'info':'secondary'}">${d.type}</span></td>
              <td style="font-size:13px">${d.uploadedBy}</td>
              <td style="font-size:12px;color:var(--gray-500)">${d.uploadedAt}</td>
              <td><div class="actions-cell">
                <button onclick="window.print()" class="btn btn-icon view" title="Print"><i class="fas fa-print"></i></button>
                <a href="/students/${d.student.id}" class="btn btn-icon edit" title="View Student"><i class="fas fa-external-link-alt"></i></a>
                ${user.role==='admin'?`<a href="/students/${d.student.id}/doc-delete/${encodeURIComponent(d.name)}" class="btn btn-icon delete" onclick="return confirm('Delete this document?')" title="Delete"><i class="fas fa-trash"></i></a>`:''}
              </div></td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`}
  </div>

  <div class="card mt-4">
    <div class="card-header"><h3><i class="fas fa-user-slash" style="color:var(--warning);margin-right:8px"></i>Students Without Documents</h3></div>
    <div class="card-body">
      ${students.filter(s=>s.documents.length===0).length===0?`<p class="text-muted">All students have at least one document.</p>`:`
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        ${students.filter(s=>s.documents.length===0).map(s=>`
          <a href="/students/${s.id}" style="display:flex;align-items:center;gap:8px;padding:8px 12px;border:1px solid var(--gray-200);border-radius:8px;font-size:13px;color:var(--gray-700);background:var(--gray-50)">
            <div class="student-avatar" style="width:28px;height:28px;font-size:11px">${s.firstName[0]}${s.lastName[0]}</div>
            ${s.firstName} ${s.lastName} <span class="badge badge-secondary">${s.class}</span>
          </a>`).join('')}
      </div>`}
    </div>
  </div>`
  return c.html(layout('Documents', body, user, 'documents'))
})

// ── Admin Panel ──
app.get('/admin', (c) => {
  const { user } = getSession(c)
  if (!user || user.role !== 'admin') return c.redirect('/dashboard')
  const msg = c.req.query('msg')
  const err = c.req.query('error')

  const body = `
  <div class="page-header">
    <div class="page-header-left">
      <div class="breadcrumb"><a href="/dashboard">Home</a> <i class="fas fa-chevron-right"></i> Admin Panel</div>
      <h1>Admin Control Panel</h1>
      <p>Manage users, system settings, and permissions.</p>
    </div>
    <button onclick="openModal('addUserModal')" class="btn btn-primary"><i class="fas fa-user-plus"></i> Add User</button>
  </div>
  ${msg?`<div class="alert" style="background:rgba(34,197,94,.08);color:#15803d;border:1px solid rgba(34,197,94,.2);margin-bottom:16px"><i class="fas fa-check-circle"></i>${msg==='user-added'?'User added successfully!':msg==='user-deleted'?'User deleted.':msg==='user-updated'?'User updated.':'Done.'}</div>`:''}
  ${err?`<div class="alert alert-danger"><i class="fas fa-exclamation-circle"></i>An error occurred. Please try again.</div>`:''}

  <div class="stats-grid">
    <div class="stat-card"><div class="stat-icon blue"><i class="fas fa-users-cog"></i></div><div class="stat-info"><div class="stat-value">${users.length}</div><div class="stat-label">Total Users</div></div></div>
    <div class="stat-card"><div class="stat-icon red"><i class="fas fa-user-shield"></i></div><div class="stat-info"><div class="stat-value">${users.filter(u=>u.role==='admin').length}</div><div class="stat-label">Administrators</div></div></div>
    <div class="stat-card"><div class="stat-icon teal"><i class="fas fa-chalkboard-teacher"></i></div><div class="stat-info"><div class="stat-value">${users.filter(u=>u.role==='teacher').length}</div><div class="stat-label">Teachers</div></div></div>
    <div class="stat-card"><div class="stat-icon green"><i class="fas fa-user-check"></i></div><div class="stat-info"><div class="stat-value">${users.filter(u=>u.status==='active').length}</div><div class="stat-label">Active Accounts</div></div></div>
  </div>

  <div class="card">
    <div class="card-header"><h3><i class="fas fa-users-cog" style="color:var(--primary);margin-right:8px"></i>System Users</h3></div>
    <div class="table-wrapper">
      <table>
        <thead><tr><th>User</th><th>Username</th><th>Role</th><th>Subject</th><th>Email</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
        <tbody>
          ${users.map(u=>`
            <tr>
              <td><div class="student-cell">
                <div class="user-avatar" style="width:36px;height:36px;border-radius:8px;background:${u.role==='admin'?'var(--primary)':'var(--teal)'};display:flex;align-items:center;justify-content:center;color:#fff;font-size:13px;font-weight:700;flex-shrink:0">${u.name.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
                <div><div class="student-name">${u.name}</div></div>
              </div></td>
              <td><code style="font-size:12px;background:var(--gray-100);padding:2px 6px;border-radius:4px">${u.username}</code></td>
              <td><span class="badge badge-${u.role==='admin'?'danger':'teal'}">${u.role.toUpperCase()}</span></td>
              <td>${u.subject||'—'}</td>
              <td style="font-size:12.5px">${u.email}</td>
              <td><span class="badge badge-${u.status==='active'?'success':'secondary'}"><span class="status-dot ${u.status}"></span>${u.status}</span></td>
              <td style="font-size:12px;color:var(--gray-500)">${u.createdAt}</td>
              <td><div class="actions-cell">
                <button onclick="openEditUser('${u.id}','${u.name}','${u.username}','${u.role}','${u.email}','${u.subject||''}','${u.status}')" class="btn btn-icon edit" title="Edit"><i class="fas fa-edit"></i></button>
                ${u.id!==user.id?`<button onclick="confirmDelete('/admin/users/${u.id}/delete','${u.name}')" class="btn btn-icon delete" title="Delete"><i class="fas fa-trash"></i></button>`:'<span style="width:30px"></span>'}
              </div></td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>

  <div class="grid-2 mt-4">
    <div class="card">
      <div class="card-header"><h3><i class="fas fa-shield-alt" style="color:var(--teal);margin-right:8px"></i>Role Permissions</h3></div>
      <div class="card-body" style="padding:0">
        <table style="font-size:13px">
          <thead><tr><th>Permission</th><th style="text-align:center">Admin</th><th style="text-align:center">Teacher</th></tr></thead>
          <tbody>
            ${[
              ['View Students','✅','✅'],['Add Students','✅','❌'],['Edit Students','✅','❌'],
              ['Delete Students','✅','❌'],['Upload Documents','✅','❌'],['View Documents','✅','✅'],
              ['Manage Users','✅','❌'],['View Logs','✅','❌'],['Search Students','✅','✅'],
            ].map(([p,a,t])=>`<tr><td style="font-weight:500">${p}</td><td style="text-align:center">${a}</td><td style="text-align:center">${t}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
    <div class="card">
      <div class="card-header"><h3><i class="fas fa-info-circle" style="color:var(--primary);margin-right:8px"></i>System Information</h3></div>
      <div class="card-body">
        <div class="info-grid">
          <div class="info-item"><label>System Name</label><p>Kianyaga High School DBMS</p></div>
          <div class="info-item"><label>Version</label><p>v2.1.0</p></div>
          <div class="info-item"><label>Total Students</label><p>${students.length}</p></div>
          <div class="info-item"><label>Total Documents</label><p>${students.reduce((s,st)=>s+st.documents.length,0)}</p></div>
          <div class="info-item"><label>Total Log Entries</label><p>${logs.length}</p></div>
          <div class="info-item"><label>Current Admin</label><p>${user.name}</p></div>
        </div>
        <hr class="section-divider">
        <div style="font-size:12px;color:var(--gray-500);background:var(--gray-50);padding:12px;border-radius:8px;border:1px solid var(--gray-200)">
          <strong style="color:var(--gray-700)"><i class="fas fa-lock" style="color:var(--teal)"></i> Privacy & Security</strong><br><br>
          All student data is stored securely and accessed only by authorized personnel. Session-based authentication ensures proper access control. System activity is fully logged for accountability.
        </div>
      </div>
    </div>
  </div>

  <!-- Add User Modal -->
  <div class="modal-overlay" id="addUserModal">
    <div class="modal">
      <div class="modal-header">
        <h3><i class="fas fa-user-plus" style="color:var(--teal);margin-right:8px"></i>Add New User</h3>
        <button class="modal-close" onclick="closeModal('addUserModal')"><i class="fas fa-times"></i></button>
      </div>
      <form method="POST" action="/admin/users/add">
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group"><label class="form-label required">Full Name</label><input type="text" name="name" class="form-control" required placeholder="e.g. Dr. Jane Njeri"></div>
            <div class="form-group"><label class="form-label required">Username</label><input type="text" name="username" class="form-control" required placeholder="e.g. teacher3"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label required">Password</label>
              <div class="pass-wrapper">
                <input type="password" id="newUserPass" name="password" class="form-control" required placeholder="Min. 6 characters">
                <i class="fas fa-eye pass-toggle" onclick="togglePass('newUserPass')"></i>
              </div>
            </div>
            <div class="form-group"><label class="form-label required">Role</label>
              <select name="role" class="form-control" required>
                <option value="teacher">Teacher</option><option value="admin">Administrator</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label required">Email</label><input type="email" name="email" class="form-control" required placeholder="user@kianyagahs.ac.ke"></div>
            <div class="form-group"><label class="form-label">Subject (Teachers)</label><input type="text" name="subject" class="form-control" placeholder="e.g. Mathematics"></div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline" onclick="closeModal('addUserModal')">Cancel</button>
          <button type="submit" class="btn btn-primary"><i class="fas fa-user-plus"></i> Add User</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Edit User Modal -->
  <div class="modal-overlay" id="editUserModal">
    <div class="modal">
      <div class="modal-header">
        <h3><i class="fas fa-edit" style="color:var(--primary);margin-right:8px"></i>Edit User</h3>
        <button class="modal-close" onclick="closeModal('editUserModal')"><i class="fas fa-times"></i></button>
      </div>
      <form method="POST" id="editUserForm" action="/admin/users/edit">
        <input type="hidden" name="userId" id="editUserId">
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group"><label class="form-label required">Full Name</label><input type="text" name="name" id="editUserName" class="form-control" required></div>
            <div class="form-group"><label class="form-label required">Username</label><input type="text" name="username" id="editUserUsername" class="form-control" required></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label required">Role</label>
              <select name="role" id="editUserRole" class="form-control" required>
                <option value="teacher">Teacher</option><option value="admin">Administrator</option>
              </select>
            </div>
            <div class="form-group"><label class="form-label required">Status</label>
              <select name="status" id="editUserStatus" class="form-control" required>
                <option value="active">Active</option><option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label required">Email</label><input type="email" name="email" id="editUserEmail" class="form-control" required></div>
            <div class="form-group"><label class="form-label">Subject</label><input type="text" name="subject" id="editUserSubject" class="form-control"></div>
          </div>
          <div class="form-group"><label class="form-label">New Password (leave blank to keep current)</label>
            <div class="pass-wrapper">
              <input type="password" id="editUserPass" name="password" class="form-control" placeholder="Leave blank to keep current">
              <i class="fas fa-eye pass-toggle" onclick="togglePass('editUserPass')"></i>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline" onclick="closeModal('editUserModal')">Cancel</button>
          <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Update User</button>
        </div>
      </form>
    </div>
  </div>

  <script>
    function openEditUser(id,name,username,role,email,subject,status){
      document.getElementById('editUserId').value=id
      document.getElementById('editUserName').value=name
      document.getElementById('editUserUsername').value=username
      document.getElementById('editUserRole').value=role
      document.getElementById('editUserEmail').value=email
      document.getElementById('editUserSubject').value=subject
      document.getElementById('editUserStatus').value=status
      openModal('editUserModal')
    }
  </script>`
  return c.html(layout('Admin Panel', body, user, 'admin'))
})

app.post('/admin/users/add', async (c) => {
  const { user } = getSession(c)
  if (!user || user.role !== 'admin') return c.redirect('/dashboard')
  const body = await c.req.parseBody()
  const newUser: User = {
    id: `u${idCounter.user++}`, username: String(body.username), password: String(body.password),
    role: (body.role as any) || 'teacher', name: String(body.name), email: String(body.email),
    subject: String(body.subject||''), createdAt: new Date().toISOString().split('T')[0], status: 'active'
  }
  users.push(newUser)
  addLog(user.id, user.username, 'ADD_USER', `${newUser.name} (${newUser.role})`)
  return c.redirect('/admin?msg=user-added')
})

app.post('/admin/users/edit', async (c) => {
  const { user } = getSession(c)
  if (!user || user.role !== 'admin') return c.redirect('/dashboard')
  const body = await c.req.parseBody()
  const target = users.find(u => u.id === String(body.userId))
  if (target) {
    Object.assign(target, {
      name: String(body.name||target.name), username: String(body.username||target.username),
      role: (body.role as any)||target.role, email: String(body.email||target.email),
      subject: String(body.subject||''), status: (body.status as any)||target.status
    })
    if (body.password) target.password = String(body.password)
    addLog(user.id, user.username, 'EDIT_USER', target.name)
  }
  return c.redirect('/admin?msg=user-updated')
})

app.get('/admin/users/:id/delete', (c) => {
  const { user } = getSession(c)
  if (!user || user.role !== 'admin') return c.redirect('/dashboard')
  const idx = users.findIndex(u => u.id === c.req.param('id'))
  if (idx !== -1 && users[idx].id !== user.id) {
    addLog(user.id, user.username, 'DELETE_USER', users[idx].name)
    users.splice(idx, 1)
  }
  return c.redirect('/admin?msg=user-deleted')
})

// ── Logs ──
app.get('/logs', (c) => {
  const { user } = getSession(c)
  if (!user || user.role !== 'admin') return c.redirect('/dashboard')
  const filterAction = c.req.query('action') || ''
  const filterUser = c.req.query('user') || ''
  let filtered = logs
  if (filterAction) filtered = filtered.filter(l => l.action === filterAction)
  if (filterUser) filtered = filtered.filter(l => l.userId === filterUser)

  const actionCounts = logs.reduce((acc:Record<string,number>,l)=>{ acc[l.action]=(acc[l.action]||0)+1; return acc }, {})
  const topActions = Object.entries(actionCounts).sort((a,b)=>b[1]-a[1]).slice(0,5)

  const body = `
  <div class="page-header">
    <div class="page-header-left">
      <div class="breadcrumb"><a href="/dashboard">Home</a> <i class="fas fa-chevron-right"></i> Activity Logs</div>
      <h1>Activity & Audit Logs</h1>
      <p>Track all system activity and user actions for accountability.</p>
    </div>
  </div>

  <div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
    <div class="stat-card"><div class="stat-icon blue"><i class="fas fa-history"></i></div><div class="stat-info"><div class="stat-value">${logs.length}</div><div class="stat-label">Total Events</div></div></div>
    <div class="stat-card"><div class="stat-icon teal"><i class="fas fa-sign-in-alt"></i></div><div class="stat-info"><div class="stat-value">${logs.filter(l=>l.action==='LOGIN').length}</div><div class="stat-label">Logins</div></div></div>
    <div class="stat-card"><div class="stat-icon green"><i class="fas fa-plus-circle"></i></div><div class="stat-info"><div class="stat-value">${logs.filter(l=>l.action.startsWith('ADD')).length}</div><div class="stat-label">Add Events</div></div></div>
    <div class="stat-card"><div class="stat-icon red"><i class="fas fa-trash"></i></div><div class="stat-info"><div class="stat-value">${logs.filter(l=>l.action.startsWith('DELETE')).length}</div><div class="stat-label">Delete Events</div></div></div>
  </div>

  <div class="grid-2 mb-4">
    <div class="card">
      <div class="card-header"><h3><i class="fas fa-chart-bar" style="color:var(--teal);margin-right:8px"></i>Top Actions</h3></div>
      <div class="card-body">
        ${topActions.map(([action,count])=>`
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
            <span class="badge ${actionBadge(action)}" style="min-width:110px;justify-content:center">${action}</span>
            <div style="flex:1;height:8px;background:var(--gray-100);border-radius:4px;overflow:hidden">
              <div style="height:100%;width:${Math.round(count/logs.length*100)}%;background:var(--teal);border-radius:4px"></div>
            </div>
            <span style="font-size:13px;font-weight:700;color:var(--gray-700);width:20px;text-align:right">${count}</span>
          </div>`).join('')}
      </div>
    </div>
    <div class="card">
      <div class="card-header"><h3><i class="fas fa-users" style="color:var(--primary);margin-right:8px"></i>Activity by User</h3></div>
      <div class="card-body">
        ${users.map(u=>{
          const cnt=logs.filter(l=>l.userId===u.id).length
          return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
            <div class="user-avatar" style="width:28px;height:28px;font-size:11px;flex-shrink:0">${u.name.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
            <div style="flex:1;min-width:0">
              <div style="font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${u.name}</div>
              <span class="badge badge-${u.role==='admin'?'danger':'teal'}" style="font-size:10px">${u.role}</span>
            </div>
            <span style="font-size:14px;font-weight:700;color:var(--primary)">${cnt}</span>
          </div>`}).join('')}
      </div>
    </div>
  </div>

  <div class="card">
    <div class="card-header">
      <h3><i class="fas fa-list-alt" style="color:var(--primary);margin-right:8px"></i>Event Log</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <select onchange="window.location.href='/logs?action='+this.value+'&user=${filterUser}'" class="form-control" style="font-size:12px;padding:6px 10px;width:auto">
          <option value="">All Actions</option>
          ${['LOGIN','LOGOUT','ADD_STUDENT','EDIT_STUDENT','DELETE_STUDENT','VIEW_STUDENT','ADD_USER','EDIT_USER','DELETE_USER','UPLOAD_DOC','DELETE_DOC'].map(a=>`<option ${filterAction===a?'selected':''} value="${a}">${a}</option>`).join('')}
        </select>
        <select onchange="window.location.href='/logs?action=${filterAction}&user='+this.value" class="form-control" style="font-size:12px;padding:6px 10px;width:auto">
          <option value="">All Users</option>
          ${users.map(u=>`<option ${filterUser===u.id?'selected':''} value="${u.id}">${u.name}</option>`).join('')}
        </select>
        <a href="/logs" class="btn btn-outline btn-sm"><i class="fas fa-times"></i> Clear</a>
      </div>
    </div>
    <div class="table-wrapper">
      <table>
        <thead><tr><th>#</th><th>Timestamp</th><th>User</th><th>Action</th><th>Target</th><th>IP</th></tr></thead>
        <tbody>
          ${filtered.length===0?`<tr><td colspan="6"><div class="empty-state"><i class="fas fa-history"></i><p>No log entries found.</p></div></td></tr>`:''}
          ${filtered.map((l,i)=>`
            <tr>
              <td style="font-size:12px;color:var(--gray-400);font-family:monospace">#${String(filtered.length-i).padStart(3,'0')}</td>
              <td style="font-size:12px;white-space:nowrap">
                <div style="font-weight:500;color:var(--gray-700)">${new Date(l.timestamp).toLocaleDateString()}</div>
                <div style="color:var(--gray-400)">${new Date(l.timestamp).toLocaleTimeString()}</div>
              </td>
              <td><div style="font-size:13px;font-weight:500">${l.userName}</div></td>
              <td><span class="badge ${actionBadge(l.action)}">${l.action}</span></td>
              <td style="font-size:13px;color:var(--gray-600)">${l.target}</td>
              <td style="font-size:12px;color:var(--gray-400);font-family:monospace">${l.ip}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`
  return c.html(layout('Activity Logs', body, user, 'logs'))
})

// ─── Exams & Analysis ────────────────────────────────────────────────────────
// Shared: stream tabs used by the exam sub-pages
function streamTabsHtml(base: string, streamList: { className: string; stream: string; label: string; count: number }[], curClass: string, curStream: string, extra: Record<string,string> = {}): string {
  return `<div class="stream-tabs">
    ${streamList.map(st => `<a class="stream-tab ${st.className===curClass && st.stream===curStream ? 'active' : ''}"
      href="${base}${qs({ class: st.className, stream: st.stream, ...extra })}">${esc(st.className)} / ${esc(st.stream)} <span style="opacity:.7">(${st.count})</span></a>`).join('')}
  </div>`
}

// Shared: pick current stream from query, falling back to first available
function resolveStream(c: any): { className: string; stream: string; streams: ReturnType<typeof allStreams> } {
  const streams = allStreams()
  const qClass = c.req.query('class') || ''
  const qStream = c.req.query('stream') || ''
  const match = streams.find(s => s.className === qClass && s.stream === qStream) || streams[0]
  return { className: match?.className || '', stream: match?.stream || '', streams }
}

// ── Exam list ──
app.get('/exams', (c) => {
  const { user } = getSession(c)
  if (!user) return c.redirect('/login')
  const msg = c.req.query('msg')

  const totalMarks = examResults.length
  const totalExams = exams.length

  const body = `
  <div class="page-header">
    <div class="page-header-left">
      <div class="breadcrumb"><a href="/dashboard">Home</a> <i class="fas fa-chevron-right"></i> Exams &amp; Analysis</div>
      <h1>Exams &amp; Analysis</h1>
      <p>Create exams, enter marks and generate merit lists, class analysis and report forms.</p>
    </div>
    ${user.role==='admin'?`<button onclick="openModal('addExamModal')" class="btn btn-primary"><i class="fas fa-plus"></i> Create Exam</button>`:''}
  </div>

  ${msg?`<div class="alert" style="background:rgba(34,197,94,.08);color:#15803d;border:1px solid rgba(34,197,94,.2)"><i class="fas fa-check-circle"></i>${msg==='exam-added'?'Exam created successfully!':msg==='exam-deleted'?'Exam deleted.':msg==='marks-saved'?'Marks saved successfully!':'Done.'}</div>`:''}

  <div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
    <div class="stat-card"><div class="stat-icon blue"><i class="fas fa-file-alt"></i></div><div class="stat-info"><div class="stat-value">${totalExams}</div><div class="stat-label">Exams</div></div></div>
    <div class="stat-card"><div class="stat-icon teal"><i class="fas fa-pen-nib"></i></div><div class="stat-info"><div class="stat-value">${totalMarks}</div><div class="stat-label">Marks Entered</div></div></div>
    <div class="stat-card"><div class="stat-icon green"><i class="fas fa-user-graduate"></i></div><div class="stat-info"><div class="stat-value">${students.length}</div><div class="stat-label">Students</div></div></div>
    <div class="stat-card"><div class="stat-icon orange"><i class="fas fa-layer-group"></i></div><div class="stat-info"><div class="stat-value">${allStreams().length}</div><div class="stat-label">Class Streams</div></div></div>
  </div>

  ${exams.length===0?`<div class="card"><div class="empty-state"><i class="fas fa-clipboard-list"></i><p>No exams yet.${user.role==='admin'?' Create your first exam to get started.':''}</p></div></div>`:`
  <div class="exam-grid">
    ${exams.map(e => {
      const rs = examResults.filter(r => r.examId === e.id)
      const studentIds = new Set(rs.map(r => r.studentId))
      const avg = rs.length ? rs.reduce((s, r) => s + (r.maxScore ? (r.score / r.maxScore) * 100 : 0), 0) / rs.length : NaN
      return `
      <div class="exam-card">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px">
          <div>
            <div class="exam-card-title">${esc(e.name)}</div>
            <div class="exam-card-meta" style="margin-top:6px">
              <span><i class="fas fa-calendar"></i> ${esc(e.term)} ${esc(e.year)}</span>
              <span><i class="fas fa-users"></i> ${studentIds.size} student${studentIds.size!==1?'s':''}</span>
            </div>
          </div>
          <span class="badge badge-teal">${rs.length} marks</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--gray-500)">
          <span>School mean</span>
          <strong style="color:var(--primary)">${fmt(avg)}%</strong>
          <span class="badge ${gradeBadgeClass(pctToGrade(avg).grade)}" style="margin-left:auto">${isFinite(avg)?pctToGrade(avg).grade:'—'}</span>
        </div>
        <div style="display:flex;gap:8px;margin-top:4px;flex-wrap:wrap">
          <a href="/exams/${e.id}" class="btn btn-primary btn-sm"><i class="fas fa-chart-pie"></i> Open</a>
          <a href="/exams/${e.id}/entry" class="btn btn-outline btn-sm"><i class="fas fa-pen"></i> Enter Marks</a>
          ${user.role==='admin'?`<button onclick="confirmDelete('/exams/${e.id}/delete','${esc(e.name.replace(/['"\\]/g,''))}')" class="btn btn-icon delete" title="Delete exam"><i class="fas fa-trash"></i></button>`:''}
        </div>
      </div>`
    }).join('')}
  </div>`}

  ${user.role==='admin'?`
  <!-- Create Exam Modal -->
  <div class="modal-overlay" id="addExamModal">
    <div class="modal">
      <div class="modal-header">
        <h3><i class="fas fa-plus-circle" style="color:var(--teal);margin-right:8px"></i>Create Exam</h3>
        <button class="modal-close" onclick="closeModal('addExamModal')"><i class="fas fa-times"></i></button>
      </div>
      <form method="POST" action="/exams/add">
        <div class="modal-body">
          <div class="form-group"><label class="form-label required">Exam Name</label><input type="text" name="name" class="form-control" required placeholder="e.g. End-Term Exam"></div>
          <div class="form-row">
            <div class="form-group"><label class="form-label required">Term</label>
              <select name="term" class="form-control" required>
                <option>Term 1</option><option>Term 2</option><option>Term 3</option>
              </select>
            </div>
            <div class="form-group"><label class="form-label required">Year</label><input type="text" name="year" class="form-control" required value="${new Date().getFullYear()}" placeholder="2024"></div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline" onclick="closeModal('addExamModal')">Cancel</button>
          <button type="submit" class="btn btn-primary"><i class="fas fa-check"></i> Create Exam</button>
        </div>
      </form>
    </div>
  </div>`:''}`
  return c.html(layout('Exams & Analysis', body, user, 'exams'))
})

app.post('/exams/add', async (c) => {
  const { user } = getSession(c)
  if (!user || user.role !== 'admin') return c.redirect('/dashboard')
  const body = await c.req.parseBody()
  const name = String(body.name || '').trim()
  const term = String(body.term || 'Term 1')
  const year = String(body.year || new Date().getFullYear())
  if (!name) return c.redirect('/exams')
  const e: Exam = {
    id: `e${idCounter.exam++}`, name, term, year,
    createdAt: new Date().toISOString().slice(0, 10), createdBy: user.username
  }
  exams.unshift(e)
  addLog(user.id, user.username, 'ADD_EXAM', name)
  return c.redirect('/exams?msg=exam-added')
})

app.get('/exams/:id/delete', (c) => {
  const { user } = getSession(c)
  if (!user || user.role !== 'admin') return c.redirect('/dashboard')
  const id = c.req.param('id')
  const idx = exams.findIndex(e => e.id === id)
  if (idx !== -1) {
    addLog(user.id, user.username, 'DELETE_EXAM', exams[idx].name)
    exams.splice(idx, 1)
    for (let i = examResults.length - 1; i >= 0; i--) {
      if (examResults[i].examId === id) examResults.splice(i, 1)
    }
  }
  return c.redirect('/exams?msg=exam-deleted')
})

// ── Exam sub-page helpers ──
function subjectsForStream(className: string, stream: string): string[] {
  const set = new Set<string>()
  for (const s of streamStudents(className, stream)) for (const sub of s.subjects) set.add(sub)
  return [...set].sort()
}

function getResult(examId: string, studentId: string, subject: string): ExamResult | undefined {
  return examResults.find(r => r.examId === examId && r.studentId === studentId && r.subject === subject)
}

function gradeColors(g: string): string {
  if (g.startsWith('A')) return '#22c55e'
  if (g.startsWith('B')) return '#3b82f6'
  if (g.startsWith('C')) return '#f59e0b'
  return '#ef4444'
}

// ── Exam overview ──
app.get('/exams/:id', (c) => {
  const { user } = getSession(c)
  if (!user) return c.redirect('/login')
  const exam = getExam(c.req.param('id'))
  if (!exam) return c.redirect('/exams')
  const { className, stream, streams } = resolveStream(c)

  const rows = className ? buildMeritList(exam.id, className, stream) : []
  const ranked = rows.filter(r => r.count > 0)
  const stats = className ? buildSubjectStats(exam.id, className, stream) : []
  const mean = ranked.length ? ranked.reduce((s, r) => s + r.average, 0) / ranked.length : NaN
  const allMarks = examResults.filter(r => r.examId === exam.id)

  const body = `
  <div class="page-header">
    <div class="page-header-left">
      <div class="breadcrumb"><a href="/dashboard">Home</a> <i class="fas fa-chevron-right"></i> <a href="/exams">Exams</a> <i class="fas fa-chevron-right"></i> ${esc(exam.name)}</div>
      <h1>${esc(exam.name)}</h1>
      <p>${esc(exam.term)} ${esc(exam.year)} · created ${esc(exam.createdAt)} by ${esc(exam.createdBy)} · ${allMarks.length} marks recorded school-wide</p>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <a href="/exams/${exam.id}/entry${qs({ class: className, stream })}" class="btn btn-primary"><i class="fas fa-pen"></i> Enter Marks</a>
      <a href="/exams/${exam.id}/analysis${qs({ class: className, stream })}" class="btn btn-teal"><i class="fas fa-chart-bar"></i> Class Analysis</a>
    </div>
  </div>

  ${streams.length===0?`<div class="card"><div class="empty-state"><i class="fas fa-users"></i><p>No students exist yet — add students to start analysing exams.</p></div></div>`:`
  ${examModuleBar(exam.id, 'overview', className, stream)}
  ${streamTabsHtml(`/exams/${exam.id}`, streams, className, stream)}

  <div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
    <div class="stat-card"><div class="stat-icon blue"><i class="fas fa-users"></i></div><div class="stat-info"><div class="stat-value">${rows.length}</div><div class="stat-label">Students in ${esc(stream)}</div></div></div>
    <div class="stat-card"><div class="stat-icon teal"><i class="fas fa-pen-nib"></i></div><div class="stat-info"><div class="stat-value">${ranked.length}</div><div class="stat-label">With Marks</div></div></div>
    <div class="stat-card"><div class="stat-icon green"><i class="fas fa-percentage"></i></div><div class="stat-info"><div class="stat-value">${fmt(mean)}%</div><div class="stat-label">Class Mean</div></div></div>
    <div class="stat-card"><div class="stat-icon orange"><i class="fas fa-trophy"></i></div><div class="stat-info"><div class="stat-value" style="font-size:18px">${ranked[0] ? esc(ranked[0].student.firstName + ' ' + ranked[0].student.lastName) : '—'}</div><div class="stat-label">Top Student</div></div></div>
  </div>

  <div class="grid-2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:16px">
    <div class="card">
      <div class="card-header"><h3><i class="fas fa-book" style="color:var(--teal);margin-right:8px"></i>Subjects</h3><span class="badge badge-secondary">${stats.length} entered</span></div>
      <div class="table-wrapper">
        <table class="analysis-table">
          <thead><tr><th>Subject</th><th class="num">Entered</th><th class="num">Mean</th><th class="num">High</th><th class="num">Low</th><th class="num">Action</th></tr></thead>
          <tbody>
            ${stats.length===0?`<tr><td colspan="6"><div class="empty-state" style="padding:24px"><p>No marks entered for this stream yet.</p></div></td></tr>`:
            stats.map(st => `<tr>
              <td style="font-weight:600;color:var(--gray-700)">${esc(st.subject)}</td>
              <td class="num">${st.entered}</td>
              <td class="num"><strong>${fmt(st.mean)}</strong></td>
              <td class="num">${fmt(st.highest, 0)}</td>
              <td class="num">${fmt(st.lowest, 0)}</td>
              <td class="num"><a href="/exams/${exam.id}/entry${qs({ class: className, stream, subject: st.subject })}" class="btn btn-outline btn-sm">Edit</a></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header"><h3><i class="fas fa-list-ol" style="color:var(--primary);margin-right:8px"></i>Top 5 — Merit List</h3><a href="/exams/${exam.id}/analysis${qs({ class: className, stream })}" class="btn btn-outline btn-sm">Full list</a></div>
      <div class="table-wrapper">
        <table class="analysis-table">
          <thead><tr><th class="num">#</th><th>Student</th><th class="num">Avg %</th><th class="num">Grade</th></tr></thead>
          <tbody>
            ${ranked.length===0?`<tr><td colspan="4"><div class="empty-state" style="padding:24px"><p>No ranked students yet.</p></div></td></tr>`:
            ranked.slice(0,5).map(r => `<tr>
              <td class="num"><span class="rank-badge ${r.rank===1?'gold':r.rank===2?'silver':r.rank===3?'bronze':''}">${r.rank}</span></td>
              <td><a href="/exams/${exam.id}/report/${r.student.id}" style="font-weight:600;color:var(--primary)">${esc(r.student.firstName)} ${esc(r.student.lastName)}</a><div style="font-size:11px;color:var(--gray-400)">${esc(r.student.admissionNo)}</div></td>
              <td class="num"><strong>${fmt(r.average)}</strong></td>
              <td class="num"><span class="badge ${gradeBadgeClass(r.grade)}">${r.grade}</span></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  </div>`}`
  return c.html(layout(exam.name, body, user, 'exams'))
})

// ── Marks entry ──
app.get('/exams/:id/entry', (c) => {
  const { user } = getSession(c)
  if (!user) return c.redirect('/login')
  const exam = getExam(c.req.param('id'))
  if (!exam) return c.redirect('/exams')
  const { className, stream, streams } = resolveStream(c)
  const msg = c.req.query('msg')
  const subjects = subjectsForStream(className, stream)
  const subject = c.req.query('subject') || subjects[0] || ''
  const list = streamStudents(className, stream)
  const existing = list.map(s => getResult(exam.id, s.id, subject))
  const firstMax = existing.find(r => r && r.maxScore)?.maxScore || 100

  const body = `
  <div class="page-header">
    <div class="page-header-left">
      <div class="breadcrumb"><a href="/dashboard">Home</a> <i class="fas fa-chevron-right"></i> <a href="/exams">Exams</a> <i class="fas fa-chevron-right"></i> <a href="/exams/${exam.id}">${esc(exam.name)}</a> <i class="fas fa-chevron-right"></i> Marks Entry</div>
      <h1>Marks Entry — ${esc(exam.name)}</h1>
      <p>${esc(exam.term)} ${esc(exam.year)} · choose a class stream and subject, then enter marks.</p>
    </div>
    <a href="/exams/${exam.id}/analysis${qs({ class: className, stream })}" class="btn btn-outline"><i class="fas fa-chart-bar"></i> Analysis</a>
  </div>

  ${msg==='marks-saved'?`<div class="alert" style="background:rgba(34,197,94,.08);color:#15803d;border:1px solid rgba(34,197,94,.2)"><i class="fas fa-check-circle"></i>Marks saved successfully!</div>`:''}

  ${examModuleBar(exam.id, 'entry', className, stream)}
  ${streamTabsHtml(`/exams/${exam.id}/entry`, streams, className, stream)}

  ${subjects.length===0?`<div class="card"><div class="empty-state"><i class="fas fa-book"></i><p>No subjects assigned to students in this stream yet.</p></div></div>`:`
  <div class="stream-tabs">
    ${subjects.map(sub => `<a class="stream-tab ${sub===subject?'active':''}"
      href="/exams/${exam.id}/entry${qs({ class: className, stream, subject: sub })}">${esc(sub)}</a>`).join('')}
  </div>

  <div class="card">
    <form method="POST" action="/exams/${exam.id}/entry">
      <input type="hidden" name="class" value="${esc(className)}">
      <input type="hidden" name="stream" value="${esc(stream)}">
      <input type="hidden" name="subject" value="${esc(subject)}">
      <div class="card-header" style="flex-wrap:wrap;gap:10px">
        <h3><i class="fas fa-pen-nib" style="color:var(--teal);margin-right:8px"></i>${esc(subject)} — ${esc(className)} / ${esc(stream)}</h3>
        <div style="display:flex;align-items:center;gap:8px">
          <label style="font-size:11px;font-weight:600;color:var(--gray-500)">Max Score</label>
          <input type="number" name="maxScore" class="mark-input" min="1" max="1000" value="${firstMax}" style="width:70px">
        </div>
      </div>
      <div class="table-wrapper">
        <table class="analysis-table">
          <thead><tr><th class="num">#</th><th>Adm. No.</th><th>Student</th><th class="num">Mark</th><th class="num">%</th><th class="num">Grade</th></tr></thead>
          <tbody>
            ${list.map((s, i) => {
              const r = existing[i]
              return `<tr>
                <td class="num">${i+1}</td>
                <td><code style="font-size:10.5px;background:var(--gray-100);padding:2px 5px;border-radius:4px">${esc(s.admissionNo)}</code></td>
                <td style="font-weight:500">${esc(s.firstName)} ${esc(s.lastName)}</td>
                <td class="num"><input type="number" name="mark_${s.id}" class="mark-input" min="0" step="0.1" value="${r ? r.score : ''}" placeholder="—"></td>
                <td class="num">${r ? fmt((r.score / r.maxScore) * 100) : '—'}</td>
                <td class="num">${r ? `<span class="badge ${gradeBadgeClass(pctToGrade((r.score / r.maxScore) * 100).grade)}">${pctToGrade((r.score / r.maxScore) * 100).grade}</span>` : '—'}</td>
              </tr>`
            }).join('')}
            ${list.length===0?`<tr><td colspan="6"><div class="empty-state" style="padding:24px"><p>No students in this stream.</p></div></td></tr>`:''}
          </tbody>
        </table>
      </div>
      <div style="padding:16px 20px;border-top:1px solid var(--gray-200);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <span class="text-muted" style="font-size:12px"><i class="fas fa-info-circle"></i> Leave a mark blank to clear an existing entry.</span>
        <div style="display:flex;gap:8px">
          <a href="/exams/${exam.id}/entry${qs({ class: className, stream, subject })}" class="btn btn-outline">Reset</a>
          <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Save Marks</button>
        </div>
      </div>
    </form>
  </div>`}`
  return c.html(layout('Marks Entry — ' + exam.name, body, user, 'exams'))
})

app.post('/exams/:id/entry', async (c) => {
  const { user } = getSession(c)
  if (!user) return c.redirect('/login')
  const exam = getExam(c.req.param('id'))
  if (!exam) return c.redirect('/exams')
  const body = await c.req.parseBody()
  const className = String(body.class || '')
  const stream = String(body.stream || '')
  const subject = String(body.subject || '')
  const maxScore = Math.min(1000, Math.max(1, Number(body.maxScore) || 100))
  if (!className || !stream || !subject) return c.redirect('/exams/' + exam.id + '/entry')

  const list = streamStudents(className, stream)
  const today = new Date().toISOString().slice(0, 10)
  let saved = 0

  for (const s of list) {
    const raw = body[`mark_${s.id}`]
    const val = raw === undefined ? '' : String(raw).trim()
    const existing = getResult(exam.id, s.id, subject)

    if (val === '') {
      if (existing) {
        const idx = examResults.indexOf(existing)
        examResults.splice(idx, 1)
      }
      continue
    }
    const score = Number(val)
    if (!Number.isFinite(score) || score < 0) continue
    const clamped = Math.min(score, maxScore)

    if (existing) {
      existing.score = clamped
      existing.maxScore = maxScore
      existing.enteredBy = user.username
      existing.updatedAt = today
    } else {
      examResults.push({
        id: `r${idCounter.result++}`, examId: exam.id, studentId: s.id,
        subject, score: clamped, maxScore, enteredBy: user.username, updatedAt: today
      })
    }
    saved++
  }

  addLog(user.id, user.username, 'ENTER_MARKS', `${exam.name} · ${className}/${stream} · ${subject} (${saved})`)
  return c.redirect(`/exams/${exam.id}/entry${qs({ class: className, stream, subject, msg: 'marks-saved' })}`)
})

// ── Grade breakdown (per subject: grade columns, means, deviations, summary row) ──
function examModuleBar(examId: string, active: string, className: string, stream: string): string {
  const items: { key: string; label: string; icon: string; href: string }[] = [
    { key: 'overview', label: 'Exam Overview', icon: 'fa-chart-pie', href: `/exams/${examId}` },
    { key: 'entry', label: 'Marks Entry', icon: 'fa-pen', href: `/exams/${examId}/entry${qs({ class: className, stream })}` },
    { key: 'breakdown', label: 'Grade Breakdown', icon: 'fa-table', href: `/exams/${examId}/grade-breakdown${qs({ class: className })}` },
    { key: 'analysis', label: 'Class Analysis', icon: 'fa-chart-bar', href: `/exams/${examId}/analysis${qs({ class: className, stream })}` },
    { key: 'list', label: 'Report Forms', icon: 'fa-file-alt', href: `/exams/${examId}/analysis${qs({ class: className, stream })}#merit-list` },
  ]
  return `<div class="module-bar">
    ${items.map(it => `<a class="module-tab ${it.key === active ? 'active' : ''}" href="${it.href}"><i class="fas ${it.icon}"></i>${it.label}</a>`).join('')}
    <span class="module-bar-right"></span>
    <a class="module-tab" href="/exams"><i class="fas fa-arrow-left"></i>All Exams</a>
  </div>`
}

function devClass(v: number): string {
  if (!Number.isFinite(v)) return 'bd-zero'
  if (v < -0.005) return 'bd-neg'
  if (v > 0.005) return 'bd-pos'
  return ''
}

function devText(v: number): string {
  if (!Number.isFinite(v)) return '—'
  const s = Math.abs(v).toFixed(2)
  if (v < -0.005) return `▼ ${s}`
  if (v > 0.005) return `▲ ${s}`
  return '0'
}

app.get('/exams/:id/grade-breakdown', (c) => {
  const { user } = getSession(c)
  if (!user) return c.redirect('/login')
  const exam = getExam(c.req.param('id'))
  if (!exam) return c.redirect('/exams')

  const classes = [...new Set(students.map(s => s.class))].sort()
  const className = c.req.query('class') || classes[0] || ''
  if (!className) {
    return c.html(layout('Grade Breakdown', `<div class="card"><div class="empty-state"><i class="fas fa-users"></i><p>No students exist yet.</p></div></div>`, user, 'exams'))
  }

  // Subjects that have marks in this exam for this class (fall back to all class subjects)
  const classStudentsList = students.filter(s => s.class === className)
  const classIds = new Set(classStudentsList.map(s => s.id))
  const markedSubjects = [...new Set(
    examResults.filter(r => r.examId === exam.id && classIds.has(r.studentId)).map(r => r.subject)
  )].sort()
  const registeredSubjects = [...new Set(classStudentsList.flatMap(s => s.subjects))].sort()
  const subjectOptions = markedSubjects.length ? markedSubjects : registeredSubjects
  const subject = c.req.query('subject') || subjectOptions[0] || ''

  const rows = subjectBreakdown(exam.id, className, subject)

  // School-wide mean for this subject (used as the reference for deviations)
  const schoolResults = examResults.filter(r => r.examId === exam.id && r.subject === subject)
  const schoolPcts = schoolResults.map(r => r.maxScore ? (r.score / r.maxScore) * 100 : 0)
  const schoolMeanMarks = schoolPcts.length ? schoolPcts.reduce((a, b) => a + b, 0) / schoolPcts.length : NaN
  const schoolMeanPoints = schoolPcts.length
    ? schoolPcts.reduce((a, p) => a + gradePointsFor(p), 0) / schoolPcts.length : NaN

  const body = `
  <div class="page-header">
    <div class="page-header-left">
      <div class="breadcrumb"><a href="/dashboard">Home</a> <i class="fas fa-chevron-right"></i> <a href="/exams">Exams</a> <i class="fas fa-chevron-right"></i> <a href="/exams/${exam.id}">${esc(exam.name)}</a> <i class="fas fa-chevron-right"></i> Grade Breakdown</div>
      <h1>${esc(exam.name)}</h1>
      <p>${esc(exam.term)} ${esc(exam.year)} · grade distribution by stream for each subject</p>
    </div>
    <button onclick="window.print()" class="btn btn-outline no-print"><i class="fas fa-print"></i> Print</button>
  </div>

  ${examModuleBar(exam.id, 'breakdown', className, '')}

  <div class="breakdown-toolbar">
    <label for="gbClass">Class</label>
    <select id="gbClass" class="mint-select" onchange="location.href='/exams/${exam.id}/grade-breakdown?class='+encodeURIComponent(this.value)">
      ${classes.map(cl => `<option value="${esc(cl)}" ${cl===className?'selected':''}>${esc(cl)}</option>`).join('')}
    </select>
    <label for="gbSubject">Subject</label>
    <select id="gbSubject" class="mint-select" onchange="location.href='/exams/${exam.id}/grade-breakdown?class='+encodeURIComponent('${esc(className)}')+'&subject='+encodeURIComponent(this.value)">
      ${subjectOptions.map(sub => `<option value="${esc(sub)}" ${sub===subject?'selected':''}>${esc(sub)}</option>`).join('')}
    </select>
    <span class="text-muted" style="font-size:12px">
      ${Number.isFinite(schoolMeanMarks) ? `School mean: <strong>${fmt(schoolMeanMarks)}</strong> marks · <strong>${fmt(schoolMeanPoints, 2)}</strong> points` : 'No marks yet'}
    </span>
  </div>

  <div class="breakdown-card">
    <h2>Grade breakdown</h2>
    <div class="sub">${esc(subject)} · ${esc(className)} · ${esc(exam.name)} ${esc(exam.term)} ${esc(exam.year)}</div>
    <div class="breakdown-wrap">
      <table class="breakdown-table">
        <thead>
          <tr>
            <th style="text-align:left">Class / Stream</th>
            ${BREAKDOWN_GRADES.map(g => `<th>${g}</th>`).join('')}
            <th>Entries</th>
            <th>Mean<br>Marks</th>
            <th>Mean Marks<br>Deviation</th>
            <th>Mean<br>Points</th>
            <th>Mean Points<br>Deviation</th>
            <th>Grade</th>
            <th>Subject Teacher</th>
            <th>TSC No</th>
          </tr>
        </thead>
        <tbody>
          ${rows.length === 0 ? `<tr><td colspan="${5 + BREAKDOWN_GRADES.length}" style="padding:22px;color:var(--gray-400)">No data for this subject and class.</td></tr>` : ''}
          ${rows.map(r => {
            const marksDev = Number.isFinite(r.meanMarks) ? r.meanMarks - schoolMeanMarks : NaN
            const pointsDev = Number.isFinite(r.meanPoints) ? r.meanPoints - schoolMeanPoints : NaN
            return `<tr class="${r.isTotal ? 'bd-total' : ''}">
              <td class="bd-label">${esc(r.label)}</td>
              ${BREAKDOWN_GRADES.map(g => r.counts[g] ? `<td>${r.counts[g]}</td>` : `<td class="bd-zero">0</td>`).join('')}
              <td>${r.entries}</td>
              <td>${Number.isFinite(r.meanMarks) ? fmt(r.meanMarks) : '—'}</td>
              <td class="${devClass(marksDev)}">${devText(marksDev)}</td>
              <td>${Number.isFinite(r.meanPoints) ? fmt(r.meanPoints, 2) : '—'}</td>
              <td class="${devClass(pointsDev)}">${devText(pointsDev)}</td>
              <td class="bd-grade">${r.grade}</td>
              <td class="bd-teacher">${esc(r.teachers) || '—'}</td>
              <td>${esc(r.tscNos) || '—'}</td>
            </tr>`
          }).join('')}
        </tbody>
      </table>
    </div>
    <div class="breakdown-note">
      X = absent · Y = registered but no mark recorded · Deviations are measured against the school-wide mean for ${esc(subject)} (${fmt(schoolMeanMarks)} marks / ${fmt(schoolMeanPoints, 2)} points).
    </div>
  </div>

  <div class="breakdown-foot no-print">
    <button onclick="window.print()" class="btn btn-primary"><i class="fas fa-file-print"></i> View Print Format</button>
  </div>`
  return c.html(layout('Grade Breakdown', body, user, 'exams'))
})

// ── Class analysis (merit list + subject stats + grade distribution) ──
app.get('/exams/:id/analysis', (c) => {
  const { user } = getSession(c)
  if (!user) return c.redirect('/login')
  const exam = getExam(c.req.param('id'))
  if (!exam) return c.redirect('/exams')
  const { className, stream, streams } = resolveStream(c)

  const rows = className ? buildMeritList(exam.id, className, stream) : []
  const ranked = rows.filter(r => r.count > 0)
  const stats = className ? buildSubjectStats(exam.id, className, stream) : []
  const subjects = subjectsForStream(className, stream)

  const means = ranked.map(r => r.average)
  const classMean = means.length ? means.reduce((a, b) => a + b, 0) / means.length : NaN
  const highest = means.length ? Math.max(...means) : NaN
  const lowest = means.length ? Math.min(...means) : NaN

  // Grade distribution across students (by average)
  const dist: Record<string, number> = {}
  for (const r of ranked) dist[r.grade] = (dist[r.grade] || 0) + 1
  const totalRanked = ranked.length || 1

  const body = `
  <div class="page-header">
    <div class="page-header-left">
      <div class="breadcrumb"><a href="/dashboard">Home</a> <i class="fas fa-chevron-right"></i> <a href="/exams">Exams</a> <i class="fas fa-chevron-right"></i> <a href="/exams/${exam.id}">${esc(exam.name)}</a> <i class="fas fa-chevron-right"></i> Analysis</div>
      <h1>Class Analysis — ${esc(className)} / ${esc(stream)}</h1>
      <p>${esc(exam.name)} · ${esc(exam.term)} ${esc(exam.year)}</p>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <a href="/exams/${exam.id}/entry${qs({ class: className, stream })}" class="btn btn-outline"><i class="fas fa-pen"></i> Enter Marks</a>
      <button onclick="window.print()" class="btn btn-primary no-print"><i class="fas fa-print"></i> Print</button>
    </div>
  </div>

  ${examModuleBar(exam.id, 'analysis', className, stream)}
  ${streamTabsHtml(`/exams/${exam.id}/analysis`, streams, className, stream)}

  <div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
    <div class="stat-card"><div class="stat-icon blue"><i class="fas fa-users"></i></div><div class="stat-info"><div class="stat-value">${ranked.length}<span style="font-size:14px;color:var(--gray-400)">/${rows.length}</span></div><div class="stat-label">Ranked Students</div></div></div>
    <div class="stat-card"><div class="stat-icon teal"><i class="fas fa-chart-line"></i></div><div class="stat-info"><div class="stat-value">${fmt(classMean)}%</div><div class="stat-label">Class Mean</div></div></div>
    <div class="stat-card"><div class="stat-icon green"><i class="fas fa-arrow-up"></i></div><div class="stat-info"><div class="stat-value">${fmt(highest)}%</div><div class="stat-label">Highest Mean</div></div></div>
    <div class="stat-card"><div class="stat-icon red"><i class="fas fa-arrow-down"></i></div><div class="stat-info"><div class="stat-value">${fmt(lowest)}%</div><div class="stat-label">Lowest Mean</div></div></div>
  </div>

  <div class="card" style="margin-bottom:20px">
    <div class="card-header"><h3><i class="fas fa-layer-group" style="color:var(--teal);margin-right:8px"></i>Grade Distribution (student means)</h3></div>
    <div class="card-body">
      ${ranked.length===0?`<p class="text-muted" style="font-size:13px">No marks entered yet.</p>`:`
      <div class="dist-bar" style="margin-bottom:12px">
        ${GRADE_SCALE.map(g => dist[g.grade] ? `<span style="width:${(dist[g.grade]/totalRanked*100).toFixed(2)}%;background:${gradeColors(g.grade)}" title="${g.grade}: ${dist[g.grade]}"></span>` : '').join('')}
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:12px">
        ${GRADE_SCALE.map(g => dist[g.grade] ? `<span style="display:flex;align-items:center;gap:5px"><span style="width:10px;height:10px;border-radius:3px;background:${gradeColors(g.grade)};display:inline-block"></span><strong>${g.grade}</strong> ${dist[g.grade]}</span>` : '').join('')}
      </div>`}
    </div>
  </div>

  <div class="card" style="margin-bottom:20px">
    <div class="card-header"><h3><i class="fas fa-book" style="color:var(--primary);margin-right:8px"></i>Subject Analysis</h3></div>
    <div class="table-wrapper">
      <table class="analysis-table">
        <thead><tr><th>Subject</th><th class="num">Entered</th><th class="num">Mean</th><th class="num">Highest</th><th class="num">Lowest</th><th>Grade spread</th></tr></thead>
        <tbody>
          ${stats.length===0?`<tr><td colspan="6"><div class="empty-state" style="padding:24px"><p>No subject marks recorded yet.</p></div></td></tr>`:
          stats.map(st => {
            const n = st.entered || 1
            return `<tr>
              <td style="font-weight:600;color:var(--gray-700)">${esc(st.subject)}</td>
              <td class="num">${st.entered}</td>
              <td class="num"><strong>${fmt(st.mean)}</strong></td>
              <td class="num">${fmt(st.highest)}</td>
              <td class="num">${fmt(st.lowest)}</td>
              <td style="min-width:160px">
                <div class="dist-bar">
                  ${GRADE_SCALE.map(g => st.gradeCounts[g.grade] ? `<span style="width:${(st.gradeCounts[g.grade]/n*100).toFixed(2)}%;background:${gradeColors(g.grade)}" title="${g.grade}: ${st.gradeCounts[g.grade]}"></span>` : '').join('')}
                </div>
              </td>
            </tr>`
          }).join('')}
        </tbody>
      </table>
    </div>
  </div>

  <div class="card" id="merit-list">
    <div class="card-header"><h3><i class="fas fa-list-ol" style="color:var(--primary);margin-right:8px"></i>Merit List</h3><span class="badge badge-secondary">${rows.length} students</span></div>
    <div class="table-wrapper">
      <table class="analysis-table">
        <thead>
          <tr>
            <th class="num">#</th><th>Adm. No.</th><th>Student</th>
            ${subjects.map(sub => `<th class="num">${esc(sub)}</th>`).join('')}
            <th class="num">Total</th><th class="num">Avg %</th><th class="num">Grade</th><th class="num no-print">Report</th>
          </tr>
        </thead>
        <tbody>
          ${rows.length===0?`<tr><td colspan="${5+subjects.length}"><div class="empty-state" style="padding:24px"><p>No students in this stream.</p></div></td></tr>`:
          rows.map(r => `<tr>
            <td class="num">${r.rank ? `<span class="rank-badge ${r.rank===1?'gold':r.rank===2?'silver':r.rank===3?'bronze':''}">${r.rank}</span>` : '—'}</td>
            <td><code style="font-size:10.5px;background:var(--gray-100);padding:2px 5px;border-radius:4px">${esc(r.student.admissionNo)}</code></td>
            <td style="font-weight:500;white-space:nowrap">${esc(r.student.firstName)} ${esc(r.student.lastName)}</td>
            ${subjects.map(sub => {
              const v = r.perSubject[sub]
              if (v === null || v === undefined) return `<td class="num" style="color:var(--gray-300)">—</td>`
              const g = pctToGrade(v).grade
              return `<td class="num" style="color:${gradeColors(g)};font-weight:600">${v}</td>`
            }).join('')}
            <td class="num">${r.total}</td>
            <td class="num"><strong>${r.count ? fmt(r.average) : '—'}</strong></td>
            <td class="num">${r.count ? `<span class="badge ${gradeBadgeClass(r.grade)}">${r.grade}</span>` : '—'}</td>
            <td class="num no-print"><a href="/exams/${exam.id}/report/${r.student.id}" class="btn btn-outline btn-sm" title="Report form"><i class="fas fa-file-alt"></i></a></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`
  return c.html(layout('Class Analysis', body, user, 'exams'))
})

// ── Printable report form (per student) ──
app.get('/exams/:id/report/:studentId', (c) => {
  const { user } = getSession(c)
  if (!user) return c.redirect('/login')
  const exam = getExam(c.req.param('id'))
  const student = students.find(s => s.id === c.req.param('studentId'))
  if (!exam || !student) return c.redirect('/exams')

  const rows = buildMeritList(exam.id, student.class, student.stream)
  const me = rows.find(r => r.student.id === student.id)
  const allMarks = examResults.filter(r => r.examId === exam.id && r.studentId === student.id)
  const avg = studentExamAverage(exam.id, student.id)
  const gradeInfo = avg === null ? null : pctToGrade(avg)
  const subjects = subjectsForStream(student.class, student.stream)

  const body = `
  <div class="page-header no-print">
    <div class="page-header-left">
      <div class="breadcrumb"><a href="/dashboard">Home</a> <i class="fas fa-chevron-right"></i> <a href="/exams">Exams</a> <i class="fas fa-chevron-right"></i> <a href="/exams/${exam.id}">${esc(exam.name)}</a> <i class="fas fa-chevron-right"></i> Report Form</div>
      <h1>Report Form</h1>
      <p>${esc(student.firstName)} ${esc(student.lastName)} · ${esc(exam.name)}</p>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <a href="/exams/${exam.id}/analysis${qs({ class: student.class, stream: student.stream })}" class="btn btn-outline"><i class="fas fa-arrow-left"></i> Back to Analysis</a>
      <button onclick="window.print()" class="btn btn-primary"><i class="fas fa-print"></i> Print / Save PDF</button>
    </div>
  </div>

  <div class="report-form">
    <h1>Kianyaga High School</h1>
    <h2>${esc(exam.name)} · ${esc(exam.term)} ${esc(exam.year)} — Student Report Form</h2>

    <div class="report-head">
      <div><div class="lbl">Student</div><div class="val">${esc(student.firstName)} ${esc(student.lastName)}</div></div>
      <div><div class="lbl">Admission No.</div><div class="val">${esc(student.admissionNo)}</div></div>
      <div><div class="lbl">Class / Stream</div><div class="val">${esc(student.class)} / ${esc(student.stream)}</div></div>
      <div><div class="lbl">Guardian</div><div class="val">${esc(student.guardianName)}</div></div>
    </div>

    <table class="report-table" style="width:100%">
      <thead><tr><th>Subject</th><th class="num" style="text-align:center">Score</th><th class="num" style="text-align:center">Out of</th><th class="num" style="text-align:center">%</th><th class="num" style="text-align:center">Grade</th><th>Remark</th></tr></thead>
      <tbody>
        ${allMarks.length===0?`<tr><td colspan="6" style="text-align:center;color:var(--gray-400);padding:18px">No marks recorded for this exam.</td></tr>`:
        allMarks.map(r => {
          const pctv = r.maxScore ? (r.score / r.maxScore) * 100 : 0
          const gi = pctToGrade(pctv)
          return `<tr>
            <td style="font-weight:500">${esc(r.subject)}</td>
            <td style="text-align:center">${r.score}</td>
            <td style="text-align:center">${r.maxScore}</td>
            <td style="text-align:center">${fmt(pctv)}</td>
            <td style="text-align:center"><span class="badge ${gradeBadgeClass(gi.grade)}">${gi.grade}</span></td>
            <td style="color:var(--gray-500)">${gi.remark}</td>
          </tr>`
        }).join('')}
      </tbody>
    </table>

    <div class="report-summary">
      <div class="box"><div class="n">${avg === null ? '—' : fmt(avg) + '%'}</div><div class="l">Mean Score</div></div>
      <div class="box"><div class="n">${gradeInfo ? gradeInfo.grade : '—'}</div><div class="l">Overall Grade</div></div>
      <div class="box"><div class="n">${me && me.rank ? me.rank : '—'}</div><div class="l">Stream Position</div></div>
      <div class="box"><div class="n">${rows.filter(r => r.count > 0).length || '—'}</div><div class="l">Ranked In Stream</div></div>
    </div>

    <div style="font-size:12.5px;color:var(--gray-600);border-top:1px solid var(--gray-200);padding-top:12px">
      <p><strong>Class teacher's remark:</strong> ${gradeInfo ? gradeInfo.remark : '—'}</p>
      <p style="margin-top:6px"><strong>Principal's signature:</strong> ____________________________ &nbsp;&nbsp; <strong>Date:</strong> ${esc(new Date().toISOString().slice(0,10))}</p>
    </div>

    <div style="margin-top:14px;font-size:11px;color:var(--gray-400);text-align:center">
      Subjects registered: ${subjects.length ? subjects.map(sub => esc(sub)).join(', ') : '—'}
    </div>
  </div>`
  return c.html(layout('Report Form', body, user, 'exams'))
})

export default app
