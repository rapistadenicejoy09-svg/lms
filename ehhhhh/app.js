// ============================================
// LMS Application - Complete Feature Set
// ============================================

// Initialize default data
function initializeData() {
    // Initialize empty users array if not exists (no default users - fully dynamic)
    if (!localStorage.getItem('lms_users')) {
        localStorage.setItem('lms_users', JSON.stringify([]));
    }

    // Initialize empty courses array if not exists (no default courses - fully dynamic)
    if (!localStorage.getItem('lms_courses')) {
        localStorage.setItem('lms_courses', JSON.stringify([]));
    }

    if (!localStorage.getItem('lms_enrollments')) {
        localStorage.setItem('lms_enrollments', JSON.stringify([]));
    }

    if (!localStorage.getItem('lms_submissions')) {
        localStorage.setItem('lms_submissions', JSON.stringify([]));
    }

    if (!localStorage.getItem('lms_grades')) {
        localStorage.setItem('lms_grades', JSON.stringify([]));
    }

    if (!localStorage.getItem('lms_announcements')) {
        localStorage.setItem('lms_announcements', JSON.stringify([]));
    }

    if (!localStorage.getItem('lms_attendance')) {
        localStorage.setItem('lms_attendance', JSON.stringify([]));
    }
}

// ============================================
// Authentication & User Management
// ============================================

let currentUser = null;

function login(username, password, role) {
    const users = JSON.parse(localStorage.getItem('lms_users') || '[]');
    
    // First, find user by username and password only
    const user = users.find(u => u.username === username && u.password === password);
    
    if (!user) {
        return { success: false, error: 'Invalid username or password!' };
    }
    
    // Check if the selected role matches the user's actual role
    if (user.role !== role) {
        return { success: false, error: `This account is registered as "${user.role}". Please select the correct role.` };
    }
    
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    showPage('dashboardPage');
    loadDashboard();
    return { success: true };
}

function register(username, email, password, role) {
    const users = JSON.parse(localStorage.getItem('lms_users') || '[]');
    
    if (users.find(u => u.username === username)) {
        alert('Username already exists!');
        return false;
    }
    
    const newUser = {
        id: Date.now(),
        username,
        email,
        password,
        role,
        name: username
    };
    
    users.push(newUser);
    localStorage.setItem('lms_users', JSON.stringify(users));
    alert('Registration successful! Please login.');
    showPage('loginPage');
    return true;
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showPage('loginPage');
}

// ============================================
// Page Navigation
// ============================================

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
}

function showSection(sectionId) {
    document.querySelectorAll('.content-section').forEach(section => section.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
}

// ============================================
// Dashboard Loading
// ============================================

function loadDashboard() {
    if (!currentUser) {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            currentUser = JSON.parse(savedUser);
        } else {
            showPage('loginPage');
            return;
        }
    }

    document.getElementById('userInfo').textContent = `${currentUser.name} (${currentUser.role})`;
    loadSidebar();
    loadDashboardHome();
}

function loadSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.innerHTML = '';

    if (currentUser.role === 'student') {
        sidebar.innerHTML = `
            <div class="sidebar-section">
                <div class="sidebar-item active" onclick="loadDashboardHome()">🏠 Dashboard</div>
                <div class="sidebar-item" onclick="loadStudentCourses()">📚 My Courses</div>
                <div class="sidebar-item" onclick="loadStudentSchedule()">📅 Schedule</div>
                <div class="sidebar-item" onclick="loadStudentMaterials()">📄 Materials</div>
                <div class="sidebar-item" onclick="loadStudentQuizzes()">✏️ Quizzes</div>
                <div class="sidebar-item" onclick="loadStudentAssignments()">📝 Assignments</div>
                <div class="sidebar-item" onclick="loadStudentGrades()">📊 Grades</div>
                <div class="sidebar-item" onclick="loadStudentAnnouncements()">📢 Announcements</div>
                <div class="sidebar-item" onclick="loadStudentProgress()">📈 Progress</div>
            </div>
        `;
    } else if (currentUser.role === 'teacher') {
        sidebar.innerHTML = `
            <div class="sidebar-section">
                <div class="sidebar-item active" onclick="loadDashboardHome()">🏠 Dashboard</div>
                <div class="sidebar-item" onclick="loadTeacherCourses()">📚 My Courses</div>
                <div class="sidebar-item" onclick="loadTeacherStudents()">👥 My Students</div>
                <div class="sidebar-item" onclick="loadTeacherGrading()">✅ Grading</div>
                <div class="sidebar-item" onclick="loadTeacherAnnouncements()">📢 Announcements</div>
                <div class="sidebar-item" onclick="loadTeacherAnalytics()">📊 Analytics</div>
            </div>
        `;
    } else if (currentUser.role === 'admin') {
        sidebar.innerHTML = `
            <div class="sidebar-section">
                <div class="sidebar-item active" onclick="loadDashboardHome()">🏠 Dashboard</div>
                <div class="sidebar-item" onclick="loadAdminUsers()">👥 Users</div>
                <div class="sidebar-item" onclick="loadAdminCourses()">📚 Courses</div>
                <div class="sidebar-item" onclick="loadAdminReports()">📊 Reports</div>
                <div class="sidebar-item" onclick="loadAdminSettings()">⚙️ Settings</div>
            </div>
        `;
    }
}

function loadDashboardHome() {
    showSection('dashboardHome');
    const statsGrid = document.getElementById('statsGrid');
    
    if (currentUser.role === 'student') {
        const courses = getStudentCourses();
        const assignments = getStudentAssignments();
        const quizzes = getStudentQuizzes();
        const completed = assignments.filter(a => a.status === 'completed').length;
        
        statsGrid.innerHTML = `
            <div class="stat-card">
                <h3>Enrolled Courses</h3>
                <div class="stat-value">${courses.length}</div>
            </div>
            <div class="stat-card">
                <h3>Active Assignments</h3>
                <div class="stat-value">${assignments.length}</div>
            </div>
            <div class="stat-card">
                <h3>Upcoming Quizzes</h3>
                <div class="stat-value">${quizzes.length}</div>
            </div>
            <div class="stat-card">
                <h3>Completed Tasks</h3>
                <div class="stat-value">${completed}</div>
            </div>
        `;
    } else if (currentUser.role === 'teacher') {
        const courses = getTeacherCourses();
        const students = getAllTeacherStudents();
        const pendingGrading = getPendingGrading().length;
        
        statsGrid.innerHTML = `
            <div class="stat-card">
                <h3>My Courses</h3>
                <div class="stat-value">${courses.length}</div>
            </div>
            <div class="stat-card">
                <h3>Total Students</h3>
                <div class="stat-value">${students.length}</div>
            </div>
            <div class="stat-card">
                <h3>Pending Grading</h3>
                <div class="stat-value">${pendingGrading}</div>
            </div>
        `;
    } else if (currentUser.role === 'admin') {
        const users = JSON.parse(localStorage.getItem('lms_users') || '[]');
        const courses = JSON.parse(localStorage.getItem('lms_courses') || '[]');
        
        statsGrid.innerHTML = `
            <div class="stat-card">
                <h3>Total Users</h3>
                <div class="stat-value">${users.length}</div>
            </div>
            <div class="stat-card">
                <h3>Total Courses</h3>
                <div class="stat-value">${courses.length}</div>
            </div>
            <div class="stat-card">
                <h3>Active Students</h3>
                <div class="stat-value">${users.filter(u => u.role === 'student').length}</div>
            </div>
            <div class="stat-card">
                <h3>Active Teachers</h3>
                <div class="stat-value">${users.filter(u => u.role === 'teacher').length}</div>
            </div>
        `;
    }
}

// ============================================
// Student Features
// ============================================

function getStudentCourses() {
    const courses = JSON.parse(localStorage.getItem('lms_courses') || '[]');
    return courses.filter(c => c.students && c.students.includes(currentUser.username));
}

function loadStudentCourses() {
    showSection('studentCourses');
    const courses = getStudentCourses();
    const container = document.getElementById('studentCoursesList');
    
    if (courses.length === 0) {
        container.innerHTML = '<p>No enrolled courses yet.</p>';
        return;
    }
    
    container.innerHTML = courses.map(course => `
        <div class="course-card" onclick="viewCourse(${course.id})">
            <h3>${course.title}</h3>
            <p>${course.description}</p>
            <p><strong>Teacher:</strong> ${course.teacherName}</p>
            <div class="course-meta">
                <span>${course.students.length} students</span>
                <span>${course.materials.length} materials</span>
            </div>
        </div>
    `).join('');
}

function loadStudentSchedule() {
    showSection('studentSchedule');
    const courses = getStudentCourses();
    const container = document.getElementById('scheduleContent');
    
    if (courses.length === 0) {
        container.innerHTML = '<p>No schedule available.</p>';
        return;
    }
    
    let scheduleHTML = '';
    courses.forEach(course => {
        course.schedule.forEach(sched => {
            scheduleHTML += `
                <div class="schedule-item">
                    <h4>${course.title}</h4>
                    <p class="schedule-time">${sched.day} - ${sched.time}</p>
                </div>
            `;
        });
    });
    
    container.innerHTML = scheduleHTML || '<p>No schedule available.</p>';
}

function loadStudentMaterials() {
    showSection('studentMaterials');
    const courses = getStudentCourses();
    const container = document.getElementById('materialsContent');
    
    let materialsHTML = '';
    courses.forEach(course => {
        course.materials.forEach(material => {
            materialsHTML += `
                <div class="material-item">
                    <div class="material-item-info">
                        <h4>${material.title}</h4>
                        <p>${course.title} • ${material.type} • ${material.uploadedAt}</p>
                    </div>
                    <button class="btn btn-primary btn-small" onclick="downloadMaterial('${material.url}')">Download</button>
                </div>
            `;
        });
    });
    
    container.innerHTML = materialsHTML || '<p>No materials available.</p>';
}

function getStudentQuizzes() {
    const courses = getStudentCourses();
    const quizzes = [];
    courses.forEach(course => {
        course.quizzes.forEach(quiz => {
            quizzes.push({ ...quiz, courseId: course.id, courseTitle: course.title });
        });
    });
    return quizzes;
}

function loadStudentQuizzes() {
    showSection('studentQuizzes');
    const quizzes = getStudentQuizzes();
    const container = document.getElementById('quizzesContent');
    
    if (quizzes.length === 0) {
        container.innerHTML = '<p>No quizzes available.</p>';
        return;
    }
    
    container.innerHTML = quizzes.map(quiz => {
        const submissions = JSON.parse(localStorage.getItem('lms_submissions') || '[]');
        const submitted = submissions.find(s => s.quizId === quiz.id && s.studentId === currentUser.username);
        
        return `
            <div class="quiz-card">
                <h4>${quiz.title}</h4>
                <p><strong>Course:</strong> ${quiz.courseTitle}</p>
                <div class="quiz-meta">
                    <span>⏱️ ${quiz.timeLimit} minutes</span>
                    <span>📊 ${quiz.totalPoints} points</span>
                    <span>❓ ${quiz.questions.length} questions</span>
                </div>
                ${submitted ? 
                    `<span class="status-badge status-completed">Completed</span>` : 
                    `<button class="btn btn-primary" onclick="startQuiz(${quiz.id}, ${quiz.courseId})">Take Quiz</button>`
                }
            </div>
        `;
    }).join('');
}

function getStudentAssignments() {
    const courses = getStudentCourses();
    const assignments = [];
    courses.forEach(course => {
        course.assignments.forEach(assignment => {
            const submissions = JSON.parse(localStorage.getItem('lms_submissions') || '[]');
            const submission = submissions.find(s => s.assignmentId === assignment.id && s.studentId === currentUser.username);
            assignments.push({
                ...assignment,
                courseId: course.id,
                courseTitle: course.title,
                status: submission ? 'submitted' : 'pending',
                submission: submission
            });
        });
    });
    return assignments;
}

function loadStudentAssignments() {
    showSection('studentAssignments');
    const assignments = getStudentAssignments();
    const container = document.getElementById('assignmentsContent');
    
    if (assignments.length === 0) {
        container.innerHTML = '<p>No assignments available.</p>';
        return;
    }
    
    container.innerHTML = assignments.map(assignment => `
        <div class="assignment-card">
            <h4>${assignment.title}</h4>
            <p><strong>Course:</strong> ${assignment.courseTitle}</p>
            <p>${assignment.description}</p>
            <div class="assignment-meta">
                <span>📅 Due: ${assignment.dueDate}</span>
                <span>📊 ${assignment.points} points</span>
                <span class="status-badge ${assignment.status === 'submitted' ? 'status-completed' : 'status-pending'}">
                    ${assignment.status === 'submitted' ? 'Submitted' : 'Pending'}
                </span>
            </div>
            ${assignment.status === 'pending' ? 
                `<button class="btn btn-primary" onclick="submitAssignment(${assignment.id}, ${assignment.courseId})">Submit Assignment</button>` :
                `<p>Submitted on: ${assignment.submission.submittedAt}</p>`
            }
        </div>
    `).join('');
}

function loadStudentGrades() {
    showSection('studentGrades');
    const grades = JSON.parse(localStorage.getItem('lms_grades') || '[]');
    const studentGrades = grades.filter(g => g.studentId === currentUser.username);
    const container = document.getElementById('gradesContent');
    
    if (studentGrades.length === 0) {
        container.innerHTML = '<p>No grades available yet.</p>';
        return;
    }
    
    const courses = JSON.parse(localStorage.getItem('lms_courses') || '[]');
    
    let tableHTML = `
        <div class="grades-table">
            <table>
                <thead>
                    <tr>
                        <th>Course</th>
                        <th>Assessment</th>
                        <th>Type</th>
                        <th>Score</th>
                        <th>Max Points</th>
                        <th>Percentage</th>
                        <th>Feedback</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    studentGrades.forEach(grade => {
        const course = courses.find(c => c.id === grade.courseId);
        const percentage = ((grade.score / grade.maxPoints) * 100).toFixed(1);
        
        tableHTML += `
            <tr>
                <td>${course ? course.title : 'N/A'}</td>
                <td>${grade.assessmentName}</td>
                <td>${grade.type}</td>
                <td>${grade.score}</td>
                <td>${grade.maxPoints}</td>
                <td>${percentage}%</td>
                <td>${grade.feedback || 'No feedback'}</td>
            </tr>
        `;
    });
    
    tableHTML += `
                </tbody>
            </table>
        </div>
    `;
    
    container.innerHTML = tableHTML;
}

function loadStudentAnnouncements() {
    showSection('studentAnnouncements');
    const announcements = JSON.parse(localStorage.getItem('lms_announcements') || '[]');
    const courses = getStudentCourses();
    const courseIds = courses.map(c => c.id);
    const relevantAnnouncements = announcements.filter(a => courseIds.includes(a.courseId));
    const container = document.getElementById('announcementsContent');
    
    if (relevantAnnouncements.length === 0) {
        container.innerHTML = '<p>No announcements available.</p>';
        return;
    }
    
    container.innerHTML = relevantAnnouncements.map(announcement => {
        const course = courses.find(c => c.id === announcement.courseId);
        return `
            <div class="announcement-item">
                <h4>${announcement.title}</h4>
                <div class="announcement-meta">
                    <span>📚 ${course ? course.title : 'N/A'}</span>
                    <span>📅 ${announcement.date}</span>
                </div>
                <p>${announcement.content}</p>
            </div>
        `;
    }).join('');
}

function loadStudentProgress() {
    showSection('studentProgress');
    const courses = getStudentCourses();
    const container = document.getElementById('progressContent');
    
    let progressHTML = '';
    courses.forEach(course => {
        const assignments = course.assignments.length;
        const quizzes = course.quizzes.length;
        const total = assignments + quizzes;
        
        const submissions = JSON.parse(localStorage.getItem('lms_submissions') || '[]');
        const completed = submissions.filter(s => {
            const courseAssignments = course.assignments.map(a => a.id);
            const courseQuizzes = course.quizzes.map(q => q.id);
            return s.courseId === course.id && s.studentId === currentUser.username &&
                   (courseAssignments.includes(s.assignmentId) || courseQuizzes.includes(s.quizId));
        }).length;
        
        const progress = total > 0 ? (completed / total) * 100 : 0;
        
        progressHTML += `
            <div class="course-card">
                <h3>${course.title}</h3>
                <p>Completed: ${completed} / ${total} tasks</p>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%"></div>
                </div>
                <p style="margin-top: 8px; font-weight: 600;">${progress.toFixed(1)}% Complete</p>
            </div>
        `;
    });
    
    container.innerHTML = progressHTML || '<p>No progress data available.</p>';
}

// ============================================
// Teacher Features
// ============================================

function getTeacherCourses() {
    const courses = JSON.parse(localStorage.getItem('lms_courses') || '[]');
    return courses.filter(c => c.teacher === currentUser.username);
}

function loadTeacherCourses() {
    showSection('teacherCourses');
    const courses = getTeacherCourses();
    const container = document.getElementById('teacherCoursesList');
    
    container.innerHTML = courses.map(course => `
        <div class="course-card">
            <h3>${course.title}</h3>
            <p>${course.description}</p>
            <div class="course-meta">
                <span>${course.students.length} students</span>
                <span>${course.materials.length} materials</span>
            </div>
            <div style="margin-top: 16px;">
                <button class="btn btn-primary btn-small" onclick="manageCourse(${course.id})">Manage</button>
            </div>
        </div>
    `).join('');
}

function getAllTeacherStudents() {
    const courses = getTeacherCourses();
    const students = new Set();
    courses.forEach(course => {
        course.students.forEach(student => students.add(student));
    });
    return Array.from(students);
}

function loadTeacherStudents() {
    showSection('teacherStudents');
    const students = getAllTeacherStudents();
    const users = JSON.parse(localStorage.getItem('lms_users') || '[]');
    const container = document.getElementById('studentsList');
    
    container.innerHTML = students.map(username => {
        const user = users.find(u => u.username === username);
        return `
            <div class="user-item">
                <div class="user-item-info">
                    <h4>${user ? user.name : username}</h4>
                    <p>${user ? user.email : ''}</p>
                </div>
                <span class="role-badge role-student">Student</span>
            </div>
        `;
    }).join('');
}

function getPendingGrading() {
    const courses = getTeacherCourses();
    const submissions = JSON.parse(localStorage.getItem('lms_submissions') || '[]');
    const grades = JSON.parse(localStorage.getItem('lms_grades') || '[]');
    
    return submissions.filter(submission => {
        const course = courses.find(c => c.id === submission.courseId);
        if (!course) return false;
        
        const isGraded = grades.find(g => 
            g.submissionId === submission.id && 
            g.studentId === submission.studentId
        );
        
        return !isGraded && (submission.type === 'assignment' || submission.type === 'quiz');
    });
}

function loadTeacherGrading() {
    showSection('teacherGrading');
    const pending = getPendingGrading();
    const container = document.getElementById('gradingContent');
    const users = JSON.parse(localStorage.getItem('lms_users') || '[]');
    const courses = JSON.parse(localStorage.getItem('lms_courses') || '[]');
    
    if (pending.length === 0) {
        container.innerHTML = '<p>No pending submissions to grade.</p>';
        return;
    }
    
    container.innerHTML = pending.map(submission => {
        const student = users.find(u => u.username === submission.studentId);
        const course = courses.find(c => c.id === submission.courseId);
        let assessmentName = '';
        let maxPoints = 0;
        
        if (submission.type === 'assignment') {
            const assignment = course.assignments.find(a => a.id === submission.assignmentId);
            assessmentName = assignment.title;
            maxPoints = assignment.points;
        } else if (submission.type === 'quiz') {
            const quiz = course.quizzes.find(q => q.id === submission.quizId);
            assessmentName = quiz.title;
            maxPoints = quiz.totalPoints;
        }
        
        return `
            <div class="assignment-card">
                <h4>${assessmentName}</h4>
                <p><strong>Student:</strong> ${student ? student.name : submission.studentId}</p>
                <p><strong>Course:</strong> ${course ? course.title : 'N/A'}</p>
                <p><strong>Type:</strong> ${submission.type}</p>
                <p><strong>Submitted:</strong> ${submission.submittedAt}</p>
                ${submission.answers ? `<p><strong>Answers:</strong> ${JSON.stringify(submission.answers)}</p>` : ''}
                ${submission.fileUrl ? `<p><strong>File:</strong> ${submission.fileUrl}</p>` : ''}
                <div style="margin-top: 16px;">
                    <input type="number" id="score_${submission.id}" placeholder="Score" max="${maxPoints}" min="0" style="padding: 8px; margin-right: 8px; width: 100px;">
                    <textarea id="feedback_${submission.id}" placeholder="Feedback" rows="2" style="width: 100%; margin-top: 8px; padding: 8px;"></textarea>
                    <button class="btn btn-primary" onclick="gradeSubmission(${submission.id}, ${submission.courseId}, '${submission.type}', '${assessmentName}', ${maxPoints})" style="margin-top: 8px;">Grade</button>
                </div>
            </div>
        `;
    }).join('');
}

function loadTeacherAnnouncements() {
    showSection('teacherAnnouncements');
    const courses = getTeacherCourses();
    const courseSelect = document.getElementById('announcementCourse');
    
    courseSelect.innerHTML = '<option value="">Select Course</option>' + 
        courses.map(c => `<option value="${c.id}">${c.title}</option>`).join('');
}

function loadTeacherAnalytics() {
    showSection('teacherAnalytics');
    const courses = getTeacherCourses();
    const container = document.getElementById('analyticsContent');
    
    let analyticsHTML = '';
    courses.forEach(course => {
        const students = course.students.length;
        const assignments = course.assignments.length;
        const quizzes = course.quizzes.length;
        const submissions = JSON.parse(localStorage.getItem('lms_submissions') || '[]');
        const courseSubmissions = submissions.filter(s => s.courseId === course.id);
        const completionRate = students > 0 ? ((courseSubmissions.length / (assignments + quizzes) / students) * 100).toFixed(1) : 0;
        
        analyticsHTML += `
            <div class="course-card">
                <h3>${course.title}</h3>
                <div class="stats-grid" style="margin-top: 16px;">
                    <div class="stat-card">
                        <h3>Students</h3>
                        <div class="stat-value">${students}</div>
                    </div>
                    <div class="stat-card">
                        <h3>Assignments</h3>
                        <div class="stat-value">${assignments}</div>
                    </div>
                    <div class="stat-card">
                        <h3>Quizzes</h3>
                        <div class="stat-value">${quizzes}</div>
                    </div>
                    <div class="stat-card">
                        <h3>Completion</h3>
                        <div class="stat-value">${completionRate}%</div>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = analyticsHTML || '<p>No analytics data available.</p>';
}

// ============================================
// Admin Features
// ============================================

function loadAdminUsers() {
    showSection('adminUsers');
    const users = JSON.parse(localStorage.getItem('lms_users') || '[]');
    const container = document.getElementById('usersList');
    
    container.innerHTML = users.map(user => `
        <div class="user-item">
            <div class="user-item-info">
                <h4>${user.name} <span class="role-badge role-${user.role}">${user.role}</span></h4>
                <p>${user.email} • @${user.username}</p>
            </div>
            <div>
                <button class="btn btn-danger btn-small" onclick="deleteUser(${user.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

function loadAdminCourses() {
    showSection('adminCourses');
    const courses = JSON.parse(localStorage.getItem('lms_courses') || '[]');
    const container = document.getElementById('allCoursesList');
    
    container.innerHTML = courses.map(course => `
        <div class="course-card">
            <h3>${course.title}</h3>
            <p>${course.description}</p>
            <p><strong>Teacher:</strong> ${course.teacherName}</p>
            <div class="course-meta">
                <span>${course.students.length} students</span>
                <span>${course.materials.length} materials</span>
            </div>
        </div>
    `).join('');
}

function loadAdminReports() {
    showSection('adminReports');
    const users = JSON.parse(localStorage.getItem('lms_users') || '[]');
    const courses = JSON.parse(localStorage.getItem('lms_courses') || '[]');
    const submissions = JSON.parse(localStorage.getItem('lms_submissions') || '[]');
    const grades = JSON.parse(localStorage.getItem('lms_grades') || '[]');
    
    const container = document.getElementById('reportsContent');
    
    container.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <h3>Total Users</h3>
                <div class="stat-value">${users.length}</div>
            </div>
            <div class="stat-card">
                <h3>Total Courses</h3>
                <div class="stat-value">${courses.length}</div>
            </div>
            <div class="stat-card">
                <h3>Total Submissions</h3>
                <div class="stat-value">${submissions.length}</div>
            </div>
            <div class="stat-card">
                <h3>Total Grades</h3>
                <div class="stat-value">${grades.length}</div>
            </div>
        </div>
        <div class="course-card" style="margin-top: 24px;">
            <h3>User Distribution</h3>
            <p>Students: ${users.filter(u => u.role === 'student').length}</p>
            <p>Teachers: ${users.filter(u => u.role === 'teacher').length}</p>
            <p>Admins: ${users.filter(u => u.role === 'admin').length}</p>
        </div>
    `;
}

function loadAdminSettings() {
    showSection('adminSettings');
    const container = document.getElementById('settingsContent');
    
    container.innerHTML = `
        <div class="course-card">
            <h3>System Settings</h3>
            <div class="form-group">
                <label>Academic Year</label>
                <input type="text" id="academicYear" value="2024-2025">
            </div>
            <div class="form-group">
                <label>Semester</label>
                <select id="semester">
                    <option>First Semester</option>
                    <option>Second Semester</option>
                </select>
            </div>
            <button class="btn btn-primary" onclick="saveSettings()">Save Settings</button>
        </div>
        <div class="course-card" style="margin-top: 24px;">
            <h3>Data Management</h3>
            <button class="btn btn-primary" onclick="exportData()" style="margin-right: 8px;">Export Data</button>
            <button class="btn btn-secondary" onclick="clearAllData()">Clear All Data</button>
        </div>
    `;
}

// ============================================
// Quiz & Assessment Functions
// ============================================

function startQuiz(quizId, courseId) {
    const courses = JSON.parse(localStorage.getItem('lms_courses') || '[]');
    const course = courses.find(c => c.id === courseId);
    const quiz = course.quizzes.find(q => q.id === quizId);
    
    if (!quiz) return;
    
    showSection('quizTaking');
    document.getElementById('quizTitle').textContent = quiz.title;
    
    let quizHTML = '';
    quiz.questions.forEach((question, qIndex) => {
        quizHTML += `
            <div class="quiz-question">
                <h4>Question ${qIndex + 1}: ${question.question}</h4>
                ${question.options.map((option, oIndex) => `
                    <div class="quiz-option" onclick="selectOption(${qIndex}, ${oIndex})" id="option_${qIndex}_${oIndex}">
                        ${option}
                    </div>
                `).join('')}
            </div>
        `;
    });
    
    document.getElementById('quizContent').innerHTML = quizHTML;
    document.getElementById('submitQuizBtn').style.display = 'block';
    document.getElementById('submitQuizBtn').onclick = () => submitQuiz(quizId, courseId, quiz);
    
    // Timer
    let timeLeft = quiz.timeLimit * 60;
    const timerElement = document.getElementById('quizTimer');
    timerElement.innerHTML = `<div class="timer">Time Remaining: ${formatTime(timeLeft)}</div>`;
    
    const timer = setInterval(() => {
        timeLeft--;
        timerElement.innerHTML = `<div class="timer">Time Remaining: ${formatTime(timeLeft)}</div>`;
        
        if (timeLeft <= 0) {
            clearInterval(timer);
            alert('Time is up! Submitting quiz...');
            submitQuiz(quizId, courseId, quiz);
        }
    }, 1000);
    
    window.quizTimer = timer;
    window.quizAnswers = {};
}

function selectOption(questionIndex, optionIndex) {
    // Remove previous selection
    const question = document.querySelectorAll(`[id^="option_${questionIndex}_"]`);
    question.forEach(el => el.classList.remove('selected'));
    
    // Add new selection
    document.getElementById(`option_${questionIndex}_${optionIndex}`).classList.add('selected');
    window.quizAnswers[questionIndex] = optionIndex;
}

function submitQuiz(quizId, courseId, quiz) {
    if (window.quizTimer) {
        clearInterval(window.quizTimer);
    }
    
    const answers = window.quizAnswers || {};
    let score = 0;
    
    quiz.questions.forEach((question, index) => {
        if (answers[index] === question.correct) {
            score += quiz.totalPoints / quiz.questions.length;
        }
    });
    
    const submission = {
        id: Date.now(),
        quizId,
        courseId,
        studentId: currentUser.username,
        type: 'quiz',
        answers,
        score: Math.round(score),
        submittedAt: new Date().toLocaleDateString()
    };
    
    const submissions = JSON.parse(localStorage.getItem('lms_submissions') || '[]');
    submissions.push(submission);
    localStorage.setItem('lms_submissions', JSON.stringify(submissions));
    
    // Auto-grade
    const grade = {
        id: Date.now(),
        studentId: currentUser.username,
        courseId,
        assessmentName: quiz.title,
        type: 'quiz',
        score: Math.round(score),
        maxPoints: quiz.totalPoints,
        feedback: `Auto-graded. You got ${Math.round((score / quiz.totalPoints) * 100)}%`,
        submissionId: submission.id
    };
    
    const grades = JSON.parse(localStorage.getItem('lms_grades') || '[]');
    grades.push(grade);
    localStorage.setItem('lms_grades', JSON.stringify(grades));
    
    alert(`Quiz submitted! Your score: ${Math.round(score)}/${quiz.totalPoints}`);
    loadStudentQuizzes();
    showSection('studentQuizzes');
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function submitAssignment(assignmentId, courseId) {
    const courses = JSON.parse(localStorage.getItem('lms_courses') || '[]');
    const course = courses.find(c => c.id === courseId);
    const assignment = course.assignments.find(a => a.id === assignmentId);
    
    const fileUrl = prompt('Enter file URL or description of your submission:');
    if (!fileUrl) return;
    
    const submission = {
        id: Date.now(),
        assignmentId,
        courseId,
        studentId: currentUser.username,
        type: 'assignment',
        fileUrl,
        submittedAt: new Date().toLocaleDateString()
    };
    
    const submissions = JSON.parse(localStorage.getItem('lms_submissions') || '[]');
    submissions.push(submission);
    localStorage.setItem('lms_submissions', JSON.stringify(submissions));
    
    alert('Assignment submitted successfully!');
    loadStudentAssignments();
}

function gradeSubmission(submissionId, courseId, type, assessmentName, maxPoints) {
    const scoreInput = document.getElementById(`score_${submissionId}`);
    const feedbackInput = document.getElementById(`feedback_${submissionId}`);
    
    const score = parseInt(scoreInput.value);
    const feedback = feedbackInput.value;
    
    if (isNaN(score) || score < 0 || score > maxPoints) {
        alert('Please enter a valid score!');
        return;
    }
    
    const submission = JSON.parse(localStorage.getItem('lms_submissions') || '[]')
        .find(s => s.id === submissionId);
    
    const grade = {
        id: Date.now(),
        studentId: submission.studentId,
        courseId,
        assessmentName,
        type,
        score,
        maxPoints,
        feedback: feedback || 'No feedback provided',
        submissionId
    };
    
    const grades = JSON.parse(localStorage.getItem('lms_grades') || '[]');
    grades.push(grade);
    localStorage.setItem('lms_grades', JSON.stringify(grades));
    
    alert('Submission graded successfully!');
    loadTeacherGrading();
}

// ============================================
// Course Management
// ============================================

function createCourse() {
    const title = prompt('Course Title:');
    if (!title) return;
    
    const description = prompt('Course Description:');
    if (!description) return;
    
    const course = {
        id: Date.now(),
        title,
        description,
        teacher: currentUser.username,
        teacherName: currentUser.name,
        students: [],
        schedule: [],
        materials: [],
        quizzes: [],
        assignments: [],
        announcements: []
    };
    
    const courses = JSON.parse(localStorage.getItem('lms_courses') || '[]');
    courses.push(course);
    localStorage.setItem('lms_courses', JSON.stringify(courses));
    
    alert('Course created successfully!');
    loadTeacherCourses();
}

function manageCourse(courseId) {
    const courses = JSON.parse(localStorage.getItem('lms_courses') || '[]');
    const course = courses.find(c => c.id === courseId);
    
    if (!course) return;
    
    const action = prompt(`Manage Course: ${course.title}\n\n1. Add Material\n2. Add Quiz\n3. Add Assignment\n4. Add Schedule\nEnter option (1-4):`);
    
    if (action === '1') {
        const title = prompt('Material Title:');
        const type = prompt('Material Type (PDF/Video/Slides):');
        if (title && type) {
            course.materials.push({
                id: Date.now(),
                title,
                type,
                url: '#',
                uploadedAt: new Date().toLocaleDateString()
            });
            localStorage.setItem('lms_courses', JSON.stringify(courses));
            alert('Material added!');
        }
    } else if (action === '2') {
        const title = prompt('Quiz Title:');
        const timeLimit = parseInt(prompt('Time Limit (minutes):'));
        const totalPoints = parseInt(prompt('Total Points:'));
        
        if (title && timeLimit && totalPoints) {
            const questions = [];
            let addMore = true;
            let qNum = 1;
            
            while (addMore) {
                const question = prompt(`Question ${qNum}:`);
                if (!question) break;
                
                const options = [];
                for (let i = 0; i < 3; i++) {
                    const option = prompt(`Option ${i + 1}:`);
                    if (option) options.push(option);
                }
                
                const correct = parseInt(prompt('Correct Answer (0-2):'));
                
                questions.push({
                    id: qNum,
                    question,
                    type: 'mcq',
                    options,
                    correct
                });
                
                addMore = confirm('Add another question?');
                qNum++;
            }
            
            course.quizzes.push({
                id: Date.now(),
                title,
                questions,
                timeLimit,
                totalPoints
            });
            
            localStorage.setItem('lms_courses', JSON.stringify(courses));
            alert('Quiz added!');
        }
    } else if (action === '3') {
        const title = prompt('Assignment Title:');
        const description = prompt('Assignment Description:');
        const dueDate = prompt('Due Date (YYYY-MM-DD):');
        const points = parseInt(prompt('Points:'));
        
        if (title && description && dueDate && points) {
            course.assignments.push({
                id: Date.now(),
                title,
                description,
                dueDate,
                points
            });
            localStorage.setItem('lms_courses', JSON.stringify(courses));
            alert('Assignment added!');
        }
    } else if (action === '4') {
        const day = prompt('Day (e.g., Monday):');
        const time = prompt('Time (e.g., 10:00 AM - 12:00 PM):');
        
        if (day && time) {
            course.schedule.push({ day, time });
            localStorage.setItem('lms_courses', JSON.stringify(courses));
            alert('Schedule added!');
        }
    }
}

// ============================================
// Announcements
// ============================================

function postAnnouncement() {
    const title = document.getElementById('announcementTitle').value;
    const content = document.getElementById('announcementContent').value;
    const courseId = parseInt(document.getElementById('announcementCourse').value);
    
    if (!title || !content || !courseId) {
        alert('Please fill all fields!');
        return;
    }
    
    const announcement = {
        id: Date.now(),
        courseId,
        title,
        content,
        date: new Date().toLocaleDateString(),
        author: currentUser.name
    };
    
    const announcements = JSON.parse(localStorage.getItem('lms_announcements') || '[]');
    announcements.push(announcement);
    localStorage.setItem('lms_announcements', JSON.stringify(announcements));
    
    // Also add to course
    const courses = JSON.parse(localStorage.getItem('lms_courses') || '[]');
    const course = courses.find(c => c.id === courseId);
    if (course) {
        course.announcements.push(announcement);
        localStorage.setItem('lms_courses', JSON.stringify(courses));
    }
    
    document.getElementById('announcementForm').reset();
    alert('Announcement posted!');
}

// ============================================
// Admin Functions
// ============================================

function addUser() {
    const username = prompt('Username:');
    if (!username) return;
    
    const email = prompt('Email:');
    if (!email) return;
    
    const password = prompt('Password:');
    if (!password) return;
    
    const role = prompt('Role (student/teacher/admin):');
    if (!role) return;
    
    const users = JSON.parse(localStorage.getItem('lms_users') || '[]');
    
    if (users.find(u => u.username === username)) {
        alert('Username already exists!');
        return;
    }
    
    users.push({
        id: Date.now(),
        username,
        email,
        password,
        role,
        name: username
    });
    
    localStorage.setItem('lms_users', JSON.stringify(users));
    alert('User added!');
    loadAdminUsers();
}

function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    const users = JSON.parse(localStorage.getItem('lms_users') || '[]');
    const filtered = users.filter(u => u.id !== userId);
    localStorage.setItem('lms_users', JSON.stringify(filtered));
    
    alert('User deleted!');
    loadAdminUsers();
}

function saveSettings() {
    alert('Settings saved!');
}

function exportData() {
    const data = {
        users: JSON.parse(localStorage.getItem('lms_users') || '[]'),
        courses: JSON.parse(localStorage.getItem('lms_courses') || '[]'),
        submissions: JSON.parse(localStorage.getItem('lms_submissions') || '[]'),
        grades: JSON.parse(localStorage.getItem('lms_grades') || '[]')
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lms_data.json';
    a.click();
    URL.revokeObjectURL(url);
}

function clearAllData() {
    if (!confirm('Are you sure? This will delete ALL data!')) return;
    
    localStorage.clear();
    initializeData();
    alert('All data cleared! Default data restored.');
    loadDashboard();
}

// ============================================
// Utility Functions
// ============================================

function downloadMaterial(url) {
    alert('Material download initiated! (In a real app, this would download the file)');
}

function viewCourse(courseId) {
    alert('Course details view (Feature can be expanded)');
}

// ============================================
// Event Listeners
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initializeData();
    
    // Check if user is already logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showPage('dashboardPage');
        loadDashboard();
    }
    
    // Login form
    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const role = document.getElementById('role').value;
        
        const result = login(username, password, role);
        if (!result.success) {
            alert(result.error);
        }
    });
    
    // Register form
    document.getElementById('registerForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('regUsername').value;
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        const role = document.getElementById('regRole').value;
        
        register(username, email, password, role);
    });
    
    // Navigation
    document.getElementById('showRegister').addEventListener('click', (e) => {
        e.preventDefault();
        showPage('registerPage');
    });
    
    document.getElementById('showLogin').addEventListener('click', (e) => {
        e.preventDefault();
        showPage('loginPage');
    });
    
    document.getElementById('logoutBtn').addEventListener('click', () => {
        logout();
    });
    
    // Teacher course creation
    document.getElementById('createCourseBtn')?.addEventListener('click', () => {
        createCourse();
    });
    
    // Announcement form
    document.getElementById('announcementForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        postAnnouncement();
    });
    
    // Admin add user
    document.getElementById('addUserBtn')?.addEventListener('click', () => {
        addUser();
    });
    
    // Sidebar item click handler
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('sidebar-item')) {
            document.querySelectorAll('.sidebar-item').forEach(item => {
                item.classList.remove('active');
            });
            e.target.classList.add('active');
        }
    });
});
