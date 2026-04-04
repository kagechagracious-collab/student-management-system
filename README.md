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

## Data Architecture
- **In-memory store** (pre-loaded with 8 sample students, 3 users)
- **Student Model**: Personal info, academic info, guardian, grades, documents, notes
- **User Model**: Username, password, role (admin/teacher), status
- **Log Model**: User, action, target, timestamp, IP

## Deployment
- **Platform**: Cloudflare Pages / Wrangler Dev
- **Status**: ✅ Active
- **Build**: `npm run build` → `dist/_worker.js`
