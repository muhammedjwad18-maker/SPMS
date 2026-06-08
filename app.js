// مۆدێلی نوێی داتابەیس بە پاڵپشتی پرسیاری داینامیکی دەروونناس
let appDatabase = JSON.parse(localStorage.getItem('spms_v4_db')) || {
    users: [
        { fullname: "بەڕێوەبەری سەرەکی", username: "admin", password: "123", role: "ADMIN" },
        { fullname: "د. نەوزاد عومەر", username: "psych", password: "123", role: "PSYCHOLOGIST" },
        { fullname: "دانا فەرەیدون", username: "student", password: "123", role: "STUDENT", grade: "پۆلی ١٢", group: "گروپی ا" }
    ],
    // پرسیارە بنەڕەتییەکان کە دەروونناس دەتوانێت دەستکاریان بکات
    questions: [
        { id: 1, text: "له‌ ماوه‌ی ئه‌م هه‌فته‌یه‌دا تا چه‌ند هه‌ستت به‌ دڵتهنگی و ته‌نیایی كردووه‌؟" },
        { id: 2, text: "ئایا له‌ كاتی ڕووبه‌ڕووبوونه‌وه‌ی كێشه‌كاندا تووشی دڵەڕاوکێی توند دەبیت؟" }
    ],
    surveys: [], 
    chats: [],   
    currentUser: null
};

function handleRoleFieldsVisibility() {
    const role = document.getElementById('reg-role').value;
    document.getElementById('student-fields').classList.toggle('d-none', role !== 'STUDENT');
    document.getElementById('parent-fields').classList.toggle('d-none', role !== 'PARENT');
    document.getElementById('security-code-wrapper').classList.toggle('d-none', role !== 'ADMIN' && role !== 'PSYCHOLOGIST');
}

function toggleAuthScreens(screen) {
    if (screen === 'register') {
        document.getElementById('login-box').classList.add('d-none');
        document.getElementById('register-box').classList.remove('d-none');
        handleRoleFieldsVisibility();
    } else {
        document.getElementById('register-box').classList.add('d-none');
        document.getElementById('login-box').classList.remove('d-none');
    }
}

function handleRegister(event) {
    event.preventDefault();
    const fullname = document.getElementById('reg-fullname').value.trim();
    const username = document.getElementById('reg-username').value.trim().toLowerCase();
    const role = document.getElementById('reg-role').value;
    const password = document.getElementById('reg-password').value;

    if ((role === 'ADMIN' || role === 'PSYCHOLOGIST') && document.getElementById('reg-access-code').value !== 'STAFF2026') {
        alert("کۆدی ڕێگەپێدانی ستاف هەڵەیە!");
        return;
    }

    let newUser = { fullname, username, password, role };
    if (role === 'STUDENT') {
        newUser.grade = document.getElementById('reg-grade').value;
        newUser.group = document.getElementById('reg-group').value;
    }
    if (role === 'PARENT') {
        const childUsername = document.getElementById('reg-child-username').value.trim().toLowerCase();
        const childExists = appDatabase.users.find(u => u.username === childUsername && u.role === 'STUDENT');
        if (!childExists) {
            alert("ئەم ناوی بەکارهێنەرەی قوتابییە بوونی نییە!");
            return;
        }
        newUser.childUsername = childUsername;
    }

    if (appDatabase.users.some(u => u.username === username)) {
        alert("ئەم ناوی بەکارهێنەرە پێشتر تۆمار کراوە!");
        return;
    }

    appDatabase.users.push(newUser);
    saveToDisk();
    alert("ئەکاونت بە سەرکەوتوویی دروستکرا!");
    toggleAuthScreens('login');
}

function handleLogin(event) {
    event.preventDefault();
    const u = document.getElementById('login-username').value.trim().toLowerCase();
    const p = document.getElementById('login-password').value;
    const found = appDatabase.users.find(user => user.username === u && user.password === p);
    
    if (found) {
        appDatabase.currentUser = found;
        saveToDisk();
        initApp();
    } else {
        alert("زانیارییەکان هەڵەن!");
    }
}

function initApp() {
    if (!appDatabase.currentUser) return;
    document.getElementById('auth-container').classList.add('d-none');
    document.getElementById('app-screen').classList.remove('d-none');
    
    const user = appDatabase.currentUser;
    document.getElementById('nav-user-info').innerText = user.fullname;
    document.getElementById('user-role-badge').innerText = user.role;
    
    document.querySelectorAll('.portal-view').forEach(p => p.classList.add('d-none'));
    document.getElementById(`portal-${user.role}`).classList.remove('d-none');
    
    if (user.role === 'PSYCHOLOGIST') {
        renderPsychPortal();
    } else if (user.role === 'PARENT') {
        renderParentPortal();
    } else if (user.role === 'STUDENT') {
        renderStudentPortal();
    }
}

// ================= کریستی کارکردنی دەروونناس (کردنەوە و سڕینەوەی پرسیار) =================
function handleCreateQuestion(event) {
    event.preventDefault();
    const txt = document.getElementById('new-question-text').value.trim();
    if(!txt) return;

    const newQ = {
        id: Date.now(),
        text: txt
    };
    appDatabase.questions.push(newQ);
    saveToDisk();
    document.getElementById('new-question-text').value = '';
    renderPsychPortal();
    alert("پرسیارەکە بە سەرکەوتوویی بڵاوکرایەوە بۆ هەموو قوتابیان!");
}

function deleteQuestion(id) {
    if(confirm("دڵنیای لە سڕینەوەی ئەم پرسیارە؟")) {
        appDatabase.questions = appDatabase.questions.filter(q => q.id !== id);
        saveToDisk();
        renderPsychPortal();
    }
}

function renderPsychPortal() {
    // پیشاندانی لیستی پرسیارەکان بۆ دەروونناس
    const qList = document.getElementById('psych-questions-list');
    if(qList) {
        qList.innerHTML = '';
        appDatabase.questions.forEach((q, index) => {
            qList.innerHTML += `
                <li class="list-group-item d-flex justify-content-between align-items-center px-0 py-2">
                    <span>${index + 1}. ${q.text}</span>
                    <button class="btn btn-sm btn-link text-danger p-0" onclick="deleteQuestion(${q.id})"><i class="fa-solid fa-trash"></i></button>
                </li>
            `;
        });
    }

    // پیشاندانی وەڵامی قوتابیان
    const tbody = document.getElementById('psych-survey-table');
    if (tbody) {
        tbody.innerHTML = '';
        appDatabase.surveys.sort((a,b) => b.timestamp.localeCompare(a.timestamp)).forEach(s => {
            let answersHtml = '';
            s.answers.forEach(ans => {
                answersHtml += `<div><strong>پرسیار:</strong> ${ans.question}<br><span class="text-primary">🔹 وەڵام: ${ans.answer}</span></div><hr class="my-1">`;
            });
            tbody.innerHTML += `<tr><td><strong>${s.studentName}</strong></td><td>${s.gradeInfo}</td><td>${answersHtml}</td></tr>`;
        });
    }

    const select = document.getElementById('chat-target-student');
    if (select) {
        select.innerHTML = '';
        const students = appDatabase.users.filter(u => u.role === 'STUDENT');
        students.forEach(st => {
            select.innerHTML += `<option value="${st.username}">${st.fullname}</option>`;
        });
        select.onchange = () => renderChatBox('psych-chat-box', select.value);
        if(students.length > 0) renderChatBox('psych-chat-box', students[0].username);
    }
}

// ================= بەشی داینامیکی قوتابی =================
function renderStudentPortal() {
    const container = document.getElementById('dynamic-questions-container');
    if(!container) return;
    container.innerHTML = '';

    if(appDatabase.questions.length === 0) {
        container.innerHTML = `<div class="alert alert-warning">هیچ پرسیارێک لەلایەن دەروونناسەوە لە ئێستادا دانەنراوە.</div>`;
        return;
    }

    // لێرەدا پرسیارەکان بە شێوەی ئۆتۆماتیکی دروست دەبن
    appDatabase.questions.forEach((q, idx) => {
        container.innerHTML += `
            <div class="mb-4 question-block">
                <label class="form-label fw-bold small">${idx + 1}. ${q.text}</label>
                <div>
                    <label class="d-block mb-1"><input type="radio" name="q_${q.id}" value="زۆر ڕووبەڕووم دەبێتەوە" title="وەڵامی یەکەم" required> زۆر ڕووبەڕووم دەبێتەوە</label>
                    <label class="d-block mb-1"><input type="radio" name="q_${q.id}" value="هەندێک جار"> هەندێک جار</label>
                    <label class="d-block mb-1"><input type="radio" name="q_${q.id}" value="هەستی پێناکەم"> هەستی پێناکەم</label>
                </div>
            </div>
        `;
    });

    renderChatBox('student-chat-box', null);
}

function submitSurvey(event) {
    event.preventDefault();
    let studentAnswers = [];

    // کۆکردنەوەی وەڵامە داینامیکییەکان
    for(let q of appDatabase.questions) {
        const opt = document.querySelector(`input[name="q_${q.id}"]:checked`);
        if(opt) {
            studentAnswers.push({
                question: q.text,
                answer: opt.value
            });
        }
    }

    appDatabase.surveys.push({
        studentUsername: appDatabase.currentUser.username,
        studentName: appDatabase.currentUser.fullname,
        gradeInfo: `${appDatabase.currentUser.grade} - ${appDatabase.currentUser.group}`,
        answers: studentAnswers, // ئۆبجێکتی تەواو دەنێرێت
        timestamp: new Date().toLocaleString('ku-IQ')
    });

    saveToDisk();
    alert("وەڵامەکانت بە سەرکەوتوویی بۆ دۆسیەی دەروونناسی نێردران.");
    document.getElementById('psych-survey-form').reset();
}

// ================= پانێڵی دایباب =================
function renderParentPortal() {
    const parent = appDatabase.currentUser;
    const child = appDatabase.users.find(u => u.username === parent.childUsername);
    if (!child) return;

    document.getElementById('parent-bound-info').innerText = `منداڵی بەستراو: ${child.fullname} (${child.grade} - ${child.group})`;
    
    const childSurvey = appDatabase.surveys.find(s => s.studentUsername === child.username);
    const container = document.getElementById('parent-child-status');
    if (childSurvey && container) {
        let h = '';
        childSurvey.answers.forEach(a => {
            h += `<div><strong>پرسیار:</strong> ${a.question}<br><span class="text-success">وەڵام: ${a.answer}</span></div><hr class="my-1">`;
        });
        container.innerHTML = `<div class="card p-3 border-info">${h}</div>`;
    }
}

// ================= سیستەمی چات و ڕێکخستن =================
function renderChatBox(boxId, targetStudentUsername) {
    const box = document.getElementById(boxId);
    if (!box) return;
    box.innerHTML = '';
    const user = appDatabase.currentUser;
    const activeStudent = user.role === 'STUDENT' ? user.username : targetStudentUsername;
    
    const filteredChats = appDatabase.chats.filter(c => c.studentUsername === activeStudent);
    filteredChats.forEach(c => {
        const cls = c.senderRole === 'STUDENT' ? 'msg-student' : 'msg-psych';
        box.innerHTML += `<div class="chat-msg ${cls}"><strong>${c.senderName}:</strong> ${c.message}</div>`;
    });
    box.scrollTop = box.scrollHeight;
}

function sendChatMessage(role) {
    const user = appDatabase.currentUser;
    let msg = '', studentUser = '';
    
    if (role === 'STUDENT') {
        msg = document.getElementById('student-chat-msg').value.trim();
        studentUser = user.username;
        if(!msg) return;
        document.getElementById('student-chat-msg').value = '';
    } else {
        msg = document.getElementById('psych-chat-msg').value.trim();
        studentUser = document.getElementById('chat-target-student').value;
        if(!msg || !studentUser) return;
        document.getElementById('psych-chat-msg').value = '';
    }
    
    appDatabase.chats.push({
        studentUsername: studentUser,
        senderName: user.fullname,
        senderRole: role,
        message: msg
    });
    saveToDisk();
    
    if(role === 'STUDENT') renderChatBox('student-chat-box', null);
    else renderChatBox('psych-chat-box', studentUser);
}

function handleChangePassword(event) {
    event.preventDefault();
    const op = document.getElementById('old-password').value;
    const np = document.getElementById('new-password').value;
    const u = appDatabase.users.find(x => x.username === appDatabase.currentUser.username);
    if(u && u.password === op) { u.password = np; saveToDisk(); alert("پاسۆرد گۆڕدرا!"); hideProfileModal(); }
    else { alert("پاسۆردی کۆن هەڵەیە!"); }
}

function showProfileModal() { document.getElementById('profile-modal').classList.remove('d-none'); }
function hideProfileModal() { document.getElementById('profile-modal').classList.add('d-none'); }
function logout() { appDatabase.currentUser = null; saveToDisk(); location.reload(); }
function saveToDisk() { localStorage.setItem('spms_v4_db', JSON.stringify(appDatabase)); }
function downloadBackup() { const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(appDatabase)); const dl = document.createElement('a'); dl.setAttribute("href", dataStr); dl.setAttribute("download", "database_v4.json"); dl.click(); }
function clearAllData() { if(confirm("دڵنیای؟")) { localStorage.clear(); location.reload(); } }

if (appDatabase.currentUser) { initApp(); }