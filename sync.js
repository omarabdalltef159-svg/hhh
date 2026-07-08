// sync.js - نظام التخزين المتزامن للمحاضرات المباشرة
const SyncStorage = {
    get: function(key) {
        try {
            const data = localStorage.getItem(key);
            if (data === null) {
                // إرجاع قيمة افتراضية حسب نوع المفتاح
                if (key === 'liveRooms') return [];
                if (key.startsWith('liveChat_')) return [];
                if (key === 'liveViewers') return {};
                return {};
            }
            return JSON.parse(data);
        } catch(e) {
            console.warn('SyncStorage.get error for key:', key, e);
            return key === 'liveRooms' ? [] : key.startsWith('liveChat_') ? [] : {};
        }
    },
    set: function(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            // إطلاق حدث لتحديث الصفحات الأخرى (نفس المتصفح)
            if (window.dispatchEvent) {
                window.dispatchEvent(new StorageEvent('storage', {
                    key: key,
                    newValue: JSON.stringify(data),
                    url: window.location.href
                }));
            }
            return true;
        } catch(e) {
            console.warn('SyncStorage.set error for key:', key, e);
            return false;
        }
    },
    // إضافة دالة للحذف الآمن
    remove: function(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch(e) {
            return false;
        }
    },
    // دالة لإضافة عنصر إلى قائمة (مفيدة للدردشة)
    push: function(key, item) {
        const data = this.get(key);
        if (Array.isArray(data)) {
            data.push(item);
            this.set(key, data);
            return data;
        }
        return [];
    }
};

// تنبيه عند تغيير التخزين من تبويب آخر
window.addEventListener('storage', function(e) {
    if (e.key && e.key.startsWith('liveChat_')) {
        // تحديث الدردشة في حالة فتح نفس الصفحة في تبويب آخر
        if (typeof renderChat === 'function') {
            renderChat();
        }
    }
    if (e.key === 'liveRooms') {
        if (typeof renderRooms === 'function') {
            renderRooms();
        }
    }
});

console.log('✅ SyncStorage loaded successfully');