const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = 'academy_secret_key_2026';

// ============ Middleware ============
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// ============ قاعدة البيانات (JSON File) ============
const DB_PATH = path.join(__dirname, 'data', 'database.json');

// التأكد من وجود مجلد data
if (!fs.existsSync(path.join(__dirname, 'data'))) {
    fs.mkdirSync(path.join(__dirname, 'data'));
}

// قراءة قاعدة البيانات
function readDB() {
    try {
        const data = fs.readFileSync(DB_PATH, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        // إنشاء قاعدة بيانات افتراضية
        const defaultDB = {
            users: [
                {
                    id: '1',
                    username: 'O5M71',
                    name: 'عمر',
                    email: 'owner@academy.com',
                    password: bcrypt.hashSync('Omar_1446_', 10),
                    role: 'owner',
                    status: 'active',
                    avatar: 'ع',
                    createdAt: new Date().toISOString()
                }
            ],
            groups: [],
            lectures: [
                { id: 1, title: 'أساسيات الحاسوب للأطفال', teacher: 'أ. محمد أحمد', duration: '08:45', year: 'prep1', yearName: 'أولى إعدادي', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' },
                { id: 2, title: 'مقدمة في الرياضيات', teacher: 'أ. فاطمة علي', duration: '12:30', year: 'prep1', yearName: 'أولى إعدادي', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4' },
                { id: 3, title: 'الخلية النباتية والحيوانية', teacher: 'د. خالد الشمري', duration: '15:20', year: 'prep2', yearName: 'ثانية إعدادي', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4' },
                { id: 4, title: 'قواعد النحو والإعراب', teacher: 'أ. سلمى حسن', duration: '20:10', year: 'prep2', yearName: 'ثانية إعدادي', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4' },
                { id: 5, title: 'قوانين الحركة لنيوتن', teacher: 'د. أحمد السيد', duration: '25:00', year: 'prep3', yearName: 'ثالثة إعدادي', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4' },
                { id: 6, title: 'الجدول الدوري وتصنيف العناصر', teacher: 'د. ليلى محمود', duration: '18:40', year: 'prep3', yearName: 'ثالثة إعدادي', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4' },
                { id: 7, title: 'المدخل إلى البرمجة بلغة بايثون', teacher: 'م. علي حسن', duration: '30:25', year: 'sec1', yearName: 'أولى ثانوي', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4' },
                { id: 8, title: 'قواعد الأزمنة في الإنجليزية', teacher: 'أ. نادية كمال', duration: '22:15', year: 'sec1', yearName: 'أولى ثانوي', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4' },
                { id: 9, title: 'الجهاز العصبي في الإنسان', teacher: 'د. منى عبدالرحمن', duration: '28:50', year: 'sec2', yearName: 'ثانية ثانوي', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4' },
                { id: 10, title: 'الحرب العالمية الثانية', teacher: 'أ. عماد الدين', duration: '35:00', year: 'sec2', yearName: 'ثانية ثانوي', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4' },
                { id: 11, title: 'التفاضل والتكامل', teacher: 'أ. خالد الشمري', duration: '40:15', year: 'sec3', yearName: 'ثالثة ثانوي', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' },
                { id: 12, title: 'الفيزياء النووية', teacher: 'د. أحمد السيد', duration: '32:40', year: 'sec3', yearName: 'ثالثة ثانوي', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4' }
            ],
            exams: [],
            liveRooms: [],
            chatMessages: {},
            notifications: [],
            attendanceLog: [],
            viewsData: {},
            likesData: {},
            commentsData: {},
            watchedLectures: [],
            profiles: {}
        };
        fs.writeFileSync(DB_PATH, JSON.stringify(defaultDB, null, 2));
        return defaultDB;
    }
}

function writeDB(data) {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// ============ Middleware للتحقق من التوكن ============
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'غير مصرح، يرجى تسجيل الدخول' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'توكن غير صالح' });
        }
        req.user = user;
        next();
    });
}

function isOwner(req, res, next) {
    if (req.user.role !== 'owner') {
        return res.status(403).json({ error: 'هذه العملية للمالك فقط' });
    }
    next();
}

function isAdminOrOwner(req, res, next) {
    if (req.user.role !== 'owner' && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'هذه العملية للمشرفين فقط' });
    }
    next();
}

// ============ مسارات المستخدمين ============
app.post('/api/auth/register', async (req, res) => {
    const { username, name, email, password } = req.body;
    const db = readDB();

    if (db.users.find(u => u.username === username)) {
        return res.status(400).json({ error: 'اسم المستخدم موجود بالفعل' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
        id: uuidv4(),
        username,
        name: name || username,
        email,
        password: hashedPassword,
        role: 'student',
        status: 'active',
        avatar: username.charAt(0),
        createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    writeDB(db);

    const token = jwt.sign(
        { id: newUser.id, username: newUser.username, role: newUser.role },
        JWT_SECRET,
        { expiresIn: '7d' }
    );

    res.status(201).json({
        success: true,
        message: 'تم إنشاء الحساب بنجاح',
        token,
        user: {
            id: newUser.id,
            username: newUser.username,
            name: newUser.name,
            role: newUser.role,
            avatar: newUser.avatar,
            email: newUser.email
        }
    });
});

app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    const db = readDB();

    const user = db.users.find(u => u.username === username);
    if (!user) {
        return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
        return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
    }

    const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
    );

    res.json({
        success: true,
        message: 'تم تسجيل الدخول بنجاح',
        token,
        user: {
            id: user.id,
            username: user.username,
            name: user.name,
            role: user.role,
            avatar: user.avatar,
            email: user.email
        }
    });
});

// ============ مسارات المجموعات ============
app.get('/api/groups', authenticateToken, (req, res) => {
    const db = readDB();
    res.json(db.groups);
});

app.post('/api/groups', authenticateToken, isAdminOrOwner, (req, res) => {
    const { name, subject, year, yearName, type, bio } = req.body;
    const db = readDB();

    const newGroup = {
        id: Date.now(),
        name,
        subject,
        year,
        yearName,
        type: type || 'public',
        bio: bio || '',
        members: [],
        pending: [],
        createdAt: new Date().toISOString()
    };

    db.groups.push(newGroup);
    writeDB(db);
    res.status(201).json(newGroup);
});

app.post('/api/groups/:id/join', authenticateToken, (req, res) => {
    const groupId = parseInt(req.params.id);
    const db = readDB();
    const group = db.groups.find(g => g.id === groupId);

    if (!group) {
        return res.status(404).json({ error: 'المجموعة غير موجودة' });
    }

    if (!group.members.includes(req.user.username)) {
        group.members.push(req.user.username);
        writeDB(db);
    }

    res.json({ success: true, message: 'تم الانضمام للمجموعة', group });
});

app.post('/api/groups/:id/leave', authenticateToken, (req, res) => {
    const groupId = parseInt(req.params.id);
    const db = readDB();
    const group = db.groups.find(g => g.id === groupId);

    if (!group) {
        return res.status(404).json({ error: 'المجموعة غير موجودة' });
    }

    group.members = group.members.filter(m => m !== req.user.username);
    writeDB(db);
    res.json({ success: true, message: 'تم الخروج من المجموعة' });
});

app.delete('/api/groups/:id', authenticateToken, isOwner, (req, res) => {
    const groupId = parseInt(req.params.id);
    const db = readDB();
    db.groups = db.groups.filter(g => g.id !== groupId);
    writeDB(db);
    res.json({ success: true, message: 'تم حذف المجموعة' });
});

// ============ مسارات الدردشة ============
app.get('/api/chat/:groupId', authenticateToken, (req, res) => {
    const groupId = req.params.groupId;
    const db = readDB();
    const messages = db.chatMessages[groupId] || [];
    res.json(messages);
});

app.post('/api/chat/:groupId', authenticateToken, (req, res) => {
    const groupId = req.params.groupId;
    const { text } = req.body;
    const db = readDB();

    if (!db.chatMessages[groupId]) {
        db.chatMessages[groupId] = [];
    }

    const message = {
        id: Date.now(),
        username: req.user.username,
        name: req.user.name || req.user.username,
        text,
        time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        timestamp: new Date().toISOString()
    };

    db.chatMessages[groupId].push(message);
    writeDB(db);
    res.status(201).json(message);
});

// ============ مسارات المحاضرات ============
app.get('/api/lectures', authenticateToken, (req, res) => {
    const db = readDB();
    res.json(db.lectures);
});

app.post('/api/lectures', authenticateToken, isAdminOrOwner, (req, res) => {
    const { title, teacher, duration, year, yearName, videoUrl } = req.body;
    const db = readDB();

    const newLecture = {
        id: Date.now(),
        title,
        teacher,
        duration: duration || '00:00',
        year,
        yearName,
        videoUrl,
        createdAt: new Date().toISOString()
    };

    db.lectures.push(newLecture);
    writeDB(db);
    res.status(201).json(newLecture);
});

app.delete('/api/lectures/:id', authenticateToken, isOwner, (req, res) => {
    const lectureId = parseInt(req.params.id);
    const db = readDB();
    db.lectures = db.lectures.filter(l => l.id !== lectureId);
    writeDB(db);
    res.json({ success: true, message: 'تم حذف المحاضرة' });
});

app.post('/api/lectures/:id/view', authenticateToken, (req, res) => {
    const lectureId = parseInt(req.params.id);
    const db = readDB();

    if (!db.viewsData[lectureId]) {
        db.viewsData[lectureId] = 0;
    }
    db.viewsData[lectureId]++;

    if (!db.watchedLectures.includes(lectureId)) {
        db.watchedLectures.push(lectureId);
    }

    writeDB(db);
    res.json({ views: db.viewsData[lectureId] });
});

app.post('/api/lectures/:id/like', authenticateToken, (req, res) => {
    const lectureId = parseInt(req.params.id);
    const db = readDB();

    if (!db.likesData[lectureId]) {
        db.likesData[lectureId] = { count: 0, likedBy: [] };
    }

    if (!db.likesData[lectureId].likedBy.includes(req.user.username)) {
        db.likesData[lectureId].count++;
        db.likesData[lectureId].likedBy.push(req.user.username);
        writeDB(db);
    }

    res.json(db.likesData[lectureId]);
});

app.post('/api/lectures/:id/comment', authenticateToken, (req, res) => {
    const lectureId = parseInt(req.params.id);
    const { text } = req.body;
    const db = readDB();

    if (!db.commentsData[lectureId]) {
        db.commentsData[lectureId] = [];
    }

    const comment = {
        id: Date.now(),
        name: req.user.name || req.user.username,
        text,
        time: 'الآن',
        timestamp: new Date().toISOString()
    };

    db.commentsData[lectureId].push(comment);
    writeDB(db);
    res.status(201).json(comment);
});

app.get('/api/lectures/:id/comments', authenticateToken, (req, res) => {
    const lectureId = parseInt(req.params.id);
    const db = readDB();
    res.json(db.commentsData[lectureId] || []);
});

// ============ مسارات الامتحانات ============
app.get('/api/exams', authenticateToken, (req, res) => {
    const db = readDB();
    res.json(db.exams);
});

app.post('/api/exams', authenticateToken, isOwner, (req, res) => {
    const { title, year, yearName, time, questions } = req.body;
    const db = readDB();

    const exam = {
        id: Date.now(),
        title,
        year,
        yearName,
        time: time || 30,
        questions,
        totalPoints: questions.reduce((sum, q) => sum + (q.points || 1), 0),
        createdAt: new Date().toISOString(),
        isActive: true
    };

    db.exams.push(exam);

    db.notifications.push({
        id: Date.now(),
        title: 'اختبار جديد',
        message: `تم إضافة اختبار "${title}" للسنة ${yearName}`,
        examId: exam.id,
        date: new Date().toLocaleDateString('ar-EG'),
        read: false,
        year: year
    });

    writeDB(db);
    res.status(201).json(exam);
});

app.delete('/api/exams/:id', authenticateToken, isOwner, (req, res) => {
    const examId = parseInt(req.params.id);
    const db = readDB();
    db.exams = db.exams.filter(e => e.id !== examId);
    writeDB(db);
    res.json({ success: true, message: 'تم حذف الاختبار' });
});

// ============ مسارات البث المباشر ============
app.get('/api/live/rooms', authenticateToken, (req, res) => {
    const db = readDB();
    const activeRooms = db.liveRooms.filter(r => r.active === true);
    res.json(activeRooms);
});

app.post('/api/live/rooms', authenticateToken, isAdminOrOwner, (req, res) => {
    const { title, year, yearName } = req.body;
    const db = readDB();

    const room = {
        id: 'live-' + Date.now(),
        title,
        year,
        yearName,
        host: req.user.username,
        hostName: req.user.name || req.user.username,
        createdAt: new Date().toLocaleTimeString('ar-EG'),
        createdDate: new Date().toISOString(),
        active: true
    };

    db.liveRooms.push(room);
    writeDB(db);
    res.status(201).json(room);
});

app.post('/api/live/rooms/:id/end', authenticateToken, isAdminOrOwner, (req, res) => {
    const roomId = req.params.id;
    const db = readDB();
    const room = db.liveRooms.find(r => r.id === roomId);

    if (room) {
        room.active = false;
        writeDB(db);
        res.json({ success: true, message: 'تم إنهاء البث' });
    } else {
        res.status(404).json({ error: 'الغرفة غير موجودة' });
    }
});

// ============ مسارات البروفايل ============
app.get('/api/profile/:username', authenticateToken, (req, res) => {
    const username = req.params.username;
    const db = readDB();
    const user = db.users.find(u => u.username === username);
    const profile = db.profiles[username] || {};

    if (!user) {
        return res.status(404).json({ error: 'المستخدم غير موجود' });
    }

    res.json({
        username: user.username,
        name: profile.displayName || user.name,
        avatar: profile.avatarLetter || user.avatar,
        avatarColor: profile.avatarColor || '#12414f',
        bio: profile.bio || 'لم تتم إضافة بايو بعد.',
        role: user.role,
        createdAt: user.createdAt || '-'
    });
});

app.post('/api/profile/update', authenticateToken, (req, res) => {
    const { displayName, bio, avatarColor, avatarLetter } = req.body;
    const db = readDB();

    if (!db.profiles[req.user.username]) {
        db.profiles[req.user.username] = {};
    }

    db.profiles[req.user.username] = {
        displayName: displayName || req.user.name,
        bio: bio || '',
        avatarColor: avatarColor || '#12414f',
        avatarLetter: avatarLetter || req.user.username.charAt(0),
        updatedAt: new Date().toISOString()
    };

    writeDB(db);
    res.json({ success: true, profile: db.profiles[req.user.username] });
});

// ============ مسارات الإشعارات ============
app.get('/api/notifications', authenticateToken, (req, res) => {
    const db = readDB();
    res.json(db.notifications);
});

app.post('/api/notifications/:id/read', authenticateToken, (req, res) => {
    const id = parseInt(req.params.id);
    const db = readDB();
    const notif = db.notifications.find(n => n.id === id);

    if (notif) {
        notif.read = true;
        writeDB(db);
    }

    res.json({ success: true });
});

// ============ مسارات الحضور ============
app.post('/api/attendance', authenticateToken, (req, res) => {
    const db = readDB();
    const today = new Date().toDateString();

    const alreadyExists = db.attendanceLog.some(
        a => a.username === req.user.username && a.date === today
    );

    if (alreadyExists) {
        return res.json({ success: false, message: 'تم تسجيل حضورك مسبقاً' });
    }

    const record = {
        id: Date.now(),
        username: req.user.username,
        name: req.user.name || req.user.username,
        date: today,
        time: new Date().toLocaleTimeString('ar-EG')
    };

    db.attendanceLog.push(record);
    writeDB(db);
    res.status(201).json(record);
});

// ============ لوحة التحكم (للمالك فقط) ============
app.get('/api/admin/stats', authenticateToken, isOwner, (req, res) => {
    const db = readDB();
    const today = new Date().toDateString();

    res.json({
        totalStudents: db.users.filter(u => u.role === 'student').length,
        totalLectures: db.lectures.length,
        totalExams: db.exams.length,
        totalGroups: db.groups.length,
        totalAdmins: db.users.filter(u => u.role === 'admin' || u.role === 'owner').length,
        todayAttendance: db.attendanceLog.filter(a => a.date === today).length,
        totalUsers: db.users.length
    });
});

app.get('/api/admin/users', authenticateToken, isOwner, (req, res) => {
    const db = readDB();
    const users = db.users.map(u => ({
        id: u.id,
        username: u.username,
        name: u.name,
        email: u.email,
        role: u.role,
        status: u.status,
        avatar: u.avatar,
        createdAt: u.createdAt
    }));
    res.json(users);
});

app.post('/api/admin/users/:username/promote', authenticateToken, isOwner, (req, res) => {
    const username = req.params.username;
    const db = readDB();
    const user = db.users.find(u => u.username === username);

    if (!user) {
        return res.status(404).json({ error: 'المستخدم غير موجود' });
    }

    if (user.role === 'owner') {
        return res.status(400).json({ error: 'لا يمكن تغيير دور المالك' });
    }

    user.role = 'admin';
    writeDB(db);
    res.json({ success: true, message: 'تمت الترقية إلى أدمن' });
});

app.post('/api/admin/users/:username/demote', authenticateToken, isOwner, (req, res) => {
    const username = req.params.username;
    const db = readDB();
    const user = db.users.find(u => u.username === username);

    if (!user) {
        return res.status(404).json({ error: 'المستخدم غير موجود' });
    }

    if (user.role === 'owner') {
        return res.status(400).json({ error: 'لا يمكن تغيير دور المالك' });
    }

    user.role = 'student';
    writeDB(db);
    res.json({ success: true, message: 'تمت إزالة صلاحية الأدمن' });
});

// ============ مسار البث الإذاعي ============
app.post('/api/broadcast', authenticateToken, isOwner, (req, res) => {
    const { title, message } = req.body;
    const db = readDB();

    db.notifications.push({
        id: Date.now(),
        title: title || '📢 إعلان مهم',
        message: message,
        icon: 'megaphone',
        date: new Date().toLocaleDateString('ar-EG'),
        read: false,
        year: 'all'
    });

    writeDB(db);
    res.json({ success: true, message: 'تم إرسال الإذاعة للجميع' });
});

// ============ تشغيل السيرفر ============
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📁 Database path: ${DB_PATH}`);
    console.log(`👤 Default user: O5M71 / Omar_1446_`);
});