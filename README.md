# Kianyaga High School DBMS

## Project Overview
- **Name**: Kianyaga High School DBMS
- **Goal**: Centralized student database management system for Kianyaga High School
- **Tech Stack**: Hono + TypeScript + Cloudflare Pages

## Features Implemented
- ✅ **Login System** — Secure auth with role-based access (Admin/Teacher) + Show Password
- ✅ **Dashboard** — Stats overview, student-by-form charts, recent activity feed
- ✅ **Student Records** — Full CRUD (add, view, edit, delete) with detailed profiles
- ✅ **Search & Filter** — Keyword + multi-filter by class, stream, status, gender
- ✅ **Document Management** — Upload, list, print, and delete student documents
- ✅ **Admin Control Panel** — User management (add/edit/delete), role permissions table
- ✅ **Activity Logs** — Full audit trail with action counts and user activity breakdown
- ✅ **Responsive Design** — Mobile-friendly sidebar + card layouts
- ✅ **Exams & Analysis (Zeraki-style)** — Create exams (name/term/year), enter marks per class-stream & subject, merit lists with ranking, class analysis (means, grade distribution, subject breakdown), subject analysis, and a printable student report form with Kenya 8-4-4 grading (A → E)

## Demo Credentials
| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `admin123` |
| Teacher | `teacher1` | `teacher123` |
| Teacher | `teacher2` | `pass456` |

## Navigation
| Page | Path | Access |
|------|------|--------|
| Login | `/login` | Public |
| Dashboard | `/dashboard` | All users |
| Students | `/students` | All users |
| Add Student | `/students/add` | Admin only |
| Student Detail | `/students/:id` | All users |
| Edit Student | `/students/:id/edit` | Admin only |
| Search | `/search` | All users |
| Documents | `/documents` | All users |
| Admin Panel | `/admin` | Admin only |
| Activity Logs | `/logs` | Admin only |
| Exams & Analysis | `/exams` | All users |
| Exam overview | `/exams/:id` | All users |
| Marks entry | `/exams/:id/entry?class=&stream=&subject=` | All users |
| Grade breakdown (per subject, per stream) | `/exams/:id/grade-breakdown?class=&subject=` | All users |
| Class analysis / merit list | `/exams/:id/analysis?class=&stream=` | All users |
| Report form (printable) | `/exams/:id/report/:studentId` | All users |
| Create exam (POST) | `/exams/add` | Admin only |
| Delete exam | `/exams/:id/delete` | Admin only |

## Data Architecture
- **In-memory store** (pre-loaded with 8 sample students, 3 users)
- **Student Model**: Personal info, academic info, guardian, grades, documents, notes
- **User Model**: Username, password, role (admin/teacher), status
- **Log Model**: User, action, target, timestamp, IP
- **Exam Model**: id, name, term, year, createdAt, createdBy
- **ExamResult Model**: id, examId, studentId, subject, score, maxScore, enteredBy, updatedAt
- **Grading**: Kenya 8-4-4 scale — A(80+), A-(75), B+(70), B(65), B-(60), C+(55), C(50), C-(45), D+(40), D(35), E(<35)
- **Seed data**: 1 exam (`e1` — Mid-Term Exam, Term 1 2024) with 37 marks across 8 students

## Deployment
- **Platform**: Cloudflare Pages / Wrangler Dev
- **Status**: ✅ Active
- **Build**: `npm run build` → `dist/_worker.js`

## Zeraki Analytics Feature Parity Roadmap

Zeraki Analytics is the reference product; this app is being built out to reach feature parity in phases.

### ✅ Phase 1 — Exams & Analysis (done)
- Create / delete exams (name, term, year)
- Per class-stream & subject marks entry (upsert, blank clears, max score configurable)
- Stream selector tabs across every analysis view
- Merit list ranked by mean % (gold/silver/bronze rank badges), per-subject score grid coloured by grade
- Class analysis: class mean, highest/lowest mean, grade-distribution bar, subject analysis table (mean/highest/lowest/grade spread)
- Subject analysis sorted by mean
- **Grade breakdown view** (subject + class selectors, grade columns A → E plus X/Y, entries, mean marks/points with deviations from the school-wide mean, grade, subject teacher, TSC no.) with a highlighted class summary row
- Grade-point scale (A=12 … E=1) and D- grade added to the grading scale
- Module tab bar across exam pages: Exam Overview · Marks Entry · Grade Breakdown · Class Analysis · Report Forms
- Printable report form per student (`window.print()` + print stylesheet, stream position, mean, overall grade, remark, signature line)

### ⏳ Upcoming phases
- **Phase 2 — Attendance Management**: daily attendance marking per class-stream, attendance summaries, absentee reports for parents
- **Phase 3 — Fee Management**: fee structures, invoices, payments/receipts, balances and fee statements
- **Phase 4 — Communication**: bulk SMS to parents (integrating a gateway), SMS templates, message logs
- **Phase 5 — Portals**: parent / student login portal with results, fees, attendance
- **Phase 6 — Timetable & Events**: school calendar, exam timetable, class timetable, events/announcements

### Notes
- Data is currently in-memory (resets on server restart); persistence via Cloudflare D1 is planned.
- Session auth is cookie-based (`session` cookie = user id); admin-only routes check `user.role === 'admin'`.
