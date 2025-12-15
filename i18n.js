// ============================================
// INTERNATIONALIZATION (i18n)
// UZ / RU / EN Translations
// ============================================

const translations = {
    uz: {
        // Common
        common: {
            save: 'Saqlash',
            cancel: 'Bekor qilish',
            delete: "O'chirish",
            edit: "Tahrirlash",
            view: "Ko'rish",
            close: 'Yopish',
            confirm: 'Tasdiqlash',
            search: 'Qidirish',
            filter: 'Filtrlash',
            export: 'Eksport qilish',
            import: 'Import qilish',
            refresh: 'Yangilash',
            loading: 'Yuklanmoqda...',
            noData: "Ma'lumot topilmadi",
            success: 'Muvaffaqiyatli',
            error: 'Xatolik',
            warning: 'Ogohlantirish',
            info: 'Ma\'lumot',
            yes: 'Ha',
            no: "Yo'q",
            ok: 'OK',
            back: 'Orqaga',
            next: 'Keyingi',
            previous: 'Oldingi',
            submit: 'Yuborish',
            reset: 'Tozalash',
            select: 'Tanlash',
            selectAll: "Hammasini tanlash",
            clear: 'Tozalash',
            apply: "Qo'llash",
            actions: 'Amallar',
            status: 'Holat',
            date: 'Sana',
            time: 'Vaqt',
            name: 'Ism',
            email: 'Email',
            phone: 'Telefon',
            address: 'Manzil',
            description: 'Tavsif',
            active: 'Faol',
            inactive: 'Nofaol',
            pending: 'Kutilmoqda',
            approved: 'Tasdiqlangan',
            rejected: 'Rad etilgan',
            suspended: 'Bloklangan'
        },
        
        // Auth
        auth: {
            login: 'Kirish',
            logout: 'Chiqish',
            register: "Ro'yxatdan o'tish",
            forgotPassword: 'Parolni unutdingizmi?',
            resetPassword: 'Parolni tiklash',
            changePassword: 'Parolni o\'zgartirish',
            email: 'Email manzil',
            password: 'Parol',
            confirmPassword: 'Parolni tasdiqlash',
            rememberMe: 'Meni eslab qol',
            loginSuccess: 'Muvaffaqiyatli kirdingiz',
            loginError: 'Email yoki parol noto\'g\'ri',
            logoutConfirm: 'Tizimdan chiqmoqchimisiz?',
            sessionExpired: 'Sessiya muddati tugadi. Iltimos, qayta kiring.'
        },
        
        // Dashboard
        dashboard: {
            title: 'Bosh sahifa',
            welcome: 'Xush kelibsiz',
            statistics: 'Statistika',
            recentActivity: 'So\'nggi faollik',
            quickActions: 'Tezkor amallar',
            notifications: 'Bildirishnomalar',
            noNotifications: 'Bildirishnomalar yo\'q',
            markAllRead: 'Barchasini o\'qildi deb belgilash'
        },
        
        // Vacancies
        vacancies: {
            title: 'Ish o\'rinlari',
            newVacancy: 'Yangi ish o\'rni',
            editVacancy: 'Ish o\'rni tahrirlash',
            vacancyDetails: 'Ish o\'rni tafsilotlari',
            subject: 'Fan',
            region: 'Hudud',
            rate: 'Stavka',
            school: 'Maktab',
            status: 'Holat',
            new: 'Yangi',
            active: 'Faol',
            closed: 'Yopilgan',
            apply: 'Ariza yuborish',
            applied: 'Ariza yuborilgan',
            filterBy: 'Filtrlash',
            sortBy: 'Saralash',
            noVacancies: 'Ish o\'rinlari topilmadi',
            applicationSubmitted: 'Ariza muvaffaqiyatli yuborildi',
            applicationError: 'Ariza yuborishda xatolik yuz berdi'
        },
        
        // Applications
        applications: {
            title: 'Mening arizalarim',
            myApplications: 'Mening arizalarim',
            applicationHistory: 'Arizalar tarixi',
            applicationDetails: 'Ariza tafsilotlari',
            submitted: 'Yuborilgan',
            pending: 'Kutilmoqda',
            approved: 'Tasdiqlangan',
            rejected: 'Rad etilgan',
            noApplications: 'Arizalar topilmadi',
            viewDetails: 'Tafsilotlarni ko\'rish',
            withdraw: 'Bekor qilish',
            withdrawConfirm: 'Arizani bekor qilmoqchimisiz?'
        },
        
        // Test Center
        testCenter: {
            title: 'Test markazi',
            availableTests: 'Mavjud testlar',
            myTests: 'Mening testlarim',
            startTest: 'Testni boshlash',
            continueTest: 'Testni davom ettirish',
            testResults: 'Test natijalari',
            timeRemaining: 'Qolgan vaqt',
            questions: 'Savollar',
            answered: 'Javob berilgan',
            notAnswered: 'Javob berilmagan',
            flagged: 'Belgilangan',
            submitTest: 'Testni yakunlash',
            submitConfirm: 'Testni yakunlashni tasdiqlaysizmi?',
            testSubmitted: 'Test muvaffaqiyatli yakunlandi',
            warning: 'Diqqat! Test oynasidan chiqishga urindingiz.',
            warningCount: 'Ko\'p marta oynadan chiqishga urindingiz. Test avtomatik yakunlanadi!',
            autosave: 'Javoblar saqlandi!'
        },
        
        // Profile
        profile: {
            title: 'Profil',
            personalInfo: 'Shaxsiy ma\'lumotlar',
            editProfile: 'Profilni tahrirlash',
            changeAvatar: 'Rasmni o\'zgartirish',
            fullName: 'To\'liq ism',
            bio: 'O\'zingiz haqingizda',
            education: 'Ta\'lim',
            experience: 'Tajriba',
            skills: 'Ko\'nikmalar',
            saveSuccess: 'Profil muvaffaqiyatli saqlandi',
            saveError: 'Profilni saqlashda xatolik yuz berdi'
        },
        
        // Admin
        admin: {
            title: 'Super Admin Dashboard',
            users: 'Foydalanuvchilar',
            userManagement: 'Foydalanuvchilar boshqaruvi',
            systemSettings: 'Tizim sozlamalari',
            aiStavka: 'AI Stavka Balancing',
            statistics: 'Statistika',
            candidates: 'Nomzodlar',
            schools: 'Maktablar',
            preschools: 'Maktabgacha',
            colleges: 'Kollejlar',
            applications: 'Arizalar',
            aiAlerts: 'AI Xabarnomalar',
            alertsCenter: 'Xabarnomalar markazi',
            markAllResolved: 'Barchasini hal qilindi deb belgilash',
            userDetails: 'Foydalanuvchi tafsilotlari',
            editUser: 'Foydalanuvchini tahrirlash',
            deleteUser: 'Foydalanuvchini o\'chirish',
            deleteUserConfirm: 'Foydalanuvchini o\'chirishni tasdiqlaysizmi?',
            exportUsers: 'Foydalanuvchilarni eksport qilish',
            searchUsers: 'Foydalanuvchilarni qidirish',
            filterByRole: 'Rol bo\'yicha filtrlash',
            filterByStatus: 'Holat bo\'yicha filtrlash'
        },
        
        // AI Stavka
        aiStavka: {
            title: 'AI Stavka Balancing',
            recommendations: 'AI Tavsiyalar',
            applyAll: 'Barchasini qo\'llash',
            applyRecommendation: 'Tavsiyani qo\'llash',
            recommendationApplied: 'Tavsiya muvaffaqiyatli qo\'llandi',
            balance: 'Muvozanat',
            optimality: 'Optimallik',
            efficiency: 'Samaradorlik',
            settings: 'AI Sozlamalari',
            sensitivity: 'AI Sezgirlik',
            autoBalance: 'Avtomatik muvozanatlashtirish',
            notificationLevel: 'Bildirishnoma darajasi',
            updateFrequency: 'Yangilanish chastotasi',
            allNotifications: 'Barchasi',
            criticalOnly: 'Faqat kritik',
            highAndCritical: 'Yuqori va kritik',
            realtime: 'Real vaqt',
            hourly: 'Har soat',
            daily: 'Kunlik',
            balanceHistory: 'Muvozanat tarixi',
            lastWeek: 'O\'tgan hafta',
            lastMonth: 'O\'tgan oy',
            yearToDate: 'Yil bo\'yi',
            critical: 'Kritik',
            high: 'Yuqori',
            medium: 'O\'rta',
            low: 'Past',
            highImpact: 'Yuqori ta\'sir',
            mediumImpact: 'O\'rta ta\'sir',
            lowImpact: 'Past ta\'sir'
        },
        
        // System
        system: {
            title: 'Tizim sozlamalari',
            general: 'Umumiy sozlamalar',
            security: 'Xavfsizlik',
            notifications: 'Bildirishnomalar',
            siteName: 'Sayt nomi',
            siteEmail: 'Email manzil',
            maintenanceMode: 'Texnik xizmat rejimi',
            maxFileSize: 'Maksimal fayl hajmi (MB)',
            sessionTimeout: 'Sessiya muddati (daqiqa)',
            maxLoginAttempts: 'Maksimal kirish urinishlari',
            twoFactorAuth: 'Ikki bosqichli autentifikatsiya',
            passwordMinLength: 'Parol minimal uzunligi',
            emailNotifications: 'Email bildirishnomalari',
            smsNotifications: 'SMS bildirishnomalari',
            pushNotifications: 'Push bildirishnomalari',
            systemStatus: 'Tizim holati',
            apiServer: 'API Server',
            database: 'Ma\'lumotlar bazasi',
            memory: 'Xotira',
            aiEngine: 'AI Engine',
            online: 'Online',
            offline: 'Offline',
            settingsSaved: 'Sozlamalar muvaffaqiyatli saqlandi'
        },
        
        // Errors
        errors: {
            required: 'Bu maydon to\'ldirilishi shart',
            invalidEmail: 'Noto\'g\'ri email manzil',
            invalidPhone: 'Noto\'g\'ri telefon raqami',
            passwordTooShort: 'Parol juda qisqa',
            passwordsDoNotMatch: 'Parollar mos kelmaydi',
            fileTooLarge: 'Fayl hajmi juda katta',
            invalidFileType: 'Noto\'g\'ri fayl turi',
            networkError: 'Tarmoq xatosi',
            serverError: 'Server xatosi',
            unauthorized: 'Ruxsat yo\'q',
            forbidden: 'Taqiqlangan',
            notFound: 'Topilmadi',
            unknownError: 'Noma\'lum xatolik'
        }
    },
    
    ru: {
        // Common
        common: {
            save: 'Сохранить',
            cancel: 'Отмена',
            delete: 'Удалить',
            edit: 'Редактировать',
            view: 'Просмотр',
            close: 'Закрыть',
            confirm: 'Подтвердить',
            search: 'Поиск',
            filter: 'Фильтр',
            export: 'Экспорт',
            import: 'Импорт',
            refresh: 'Обновить',
            loading: 'Загрузка...',
            noData: 'Данные не найдены',
            success: 'Успешно',
            error: 'Ошибка',
            warning: 'Предупреждение',
            info: 'Информация',
            yes: 'Да',
            no: 'Нет',
            ok: 'OK',
            back: 'Назад',
            next: 'Следующий',
            previous: 'Предыдущий',
            submit: 'Отправить',
            reset: 'Сброс',
            select: 'Выбрать',
            selectAll: 'Выбрать все',
            clear: 'Очистить',
            apply: 'Применить',
            actions: 'Действия',
            status: 'Статус',
            date: 'Дата',
            time: 'Время',
            name: 'Имя',
            email: 'Email',
            phone: 'Телефон',
            address: 'Адрес',
            description: 'Описание',
            active: 'Активный',
            inactive: 'Неактивный',
            pending: 'В ожидании',
            approved: 'Одобрено',
            rejected: 'Отклонено',
            suspended: 'Заблокировано'
        },
        
        // Auth
        auth: {
            login: 'Вход',
            logout: 'Выход',
            register: 'Регистрация',
            forgotPassword: 'Забыли пароль?',
            resetPassword: 'Сброс пароля',
            changePassword: 'Изменить пароль',
            email: 'Email адрес',
            password: 'Пароль',
            confirmPassword: 'Подтвердите пароль',
            rememberMe: 'Запомнить меня',
            loginSuccess: 'Успешный вход',
            loginError: 'Неверный email или пароль',
            logoutConfirm: 'Вы уверены, что хотите выйти?',
            sessionExpired: 'Сессия истекла. Пожалуйста, войдите снова.'
        },
        
        // Dashboard
        dashboard: {
            title: 'Главная',
            welcome: 'Добро пожаловать',
            statistics: 'Статистика',
            recentActivity: 'Недавняя активность',
            quickActions: 'Быстрые действия',
            notifications: 'Уведомления',
            noNotifications: 'Нет уведомлений',
            markAllRead: 'Отметить все как прочитанные'
        },
        
        // Vacancies
        vacancies: {
            title: 'Вакансии',
            newVacancy: 'Новая вакансия',
            editVacancy: 'Редактировать вакансию',
            vacancyDetails: 'Детали вакансии',
            subject: 'Предмет',
            region: 'Регион',
            rate: 'Ставка',
            school: 'Школа',
            status: 'Статус',
            new: 'Новая',
            active: 'Активная',
            closed: 'Закрыта',
            apply: 'Подать заявку',
            applied: 'Заявка подана',
            filterBy: 'Фильтр',
            sortBy: 'Сортировка',
            noVacancies: 'Вакансии не найдены',
            applicationSubmitted: 'Заявка успешно отправлена',
            applicationError: 'Ошибка при отправке заявки'
        },
        
        // Applications
        applications: {
            title: 'Мои заявки',
            myApplications: 'Мои заявки',
            applicationHistory: 'История заявок',
            applicationDetails: 'Детали заявки',
            submitted: 'Отправлено',
            pending: 'В ожидании',
            approved: 'Одобрено',
            rejected: 'Отклонено',
            noApplications: 'Заявки не найдены',
            viewDetails: 'Просмотр деталей',
            withdraw: 'Отозвать',
            withdrawConfirm: 'Вы уверены, что хотите отозвать заявку?'
        },
        
        // Test Center
        testCenter: {
            title: 'Тестовый центр',
            availableTests: 'Доступные тесты',
            myTests: 'Мои тесты',
            startTest: 'Начать тест',
            continueTest: 'Продолжить тест',
            testResults: 'Результаты теста',
            timeRemaining: 'Оставшееся время',
            questions: 'Вопросы',
            answered: 'Отвечено',
            notAnswered: 'Не отвечено',
            flagged: 'Отмечено',
            submitTest: 'Завершить тест',
            submitConfirm: 'Вы уверены, что хотите завершить тест?',
            testSubmitted: 'Тест успешно завершен',
            warning: 'Внимание! Вы попытались покинуть окно теста.',
            warningCount: 'Вы слишком часто покидали окно. Тест будет автоматически завершен!',
            autosave: 'Ответы сохранены!'
        },
        
        // Profile
        profile: {
            title: 'Профиль',
            personalInfo: 'Личная информация',
            editProfile: 'Редактировать профиль',
            changeAvatar: 'Изменить фото',
            fullName: 'Полное имя',
            bio: 'О себе',
            education: 'Образование',
            experience: 'Опыт',
            skills: 'Навыки',
            saveSuccess: 'Профиль успешно сохранен',
            saveError: 'Ошибка при сохранении профиля'
        },
        
        // Admin
        admin: {
            title: 'Супер Админ Панель',
            users: 'Пользователи',
            userManagement: 'Управление пользователями',
            systemSettings: 'Настройки системы',
            aiStavka: 'AI Балансировка ставок',
            statistics: 'Статистика',
            candidates: 'Кандидаты',
            schools: 'Школы',
            preschools: 'Дошкольные',
            colleges: 'Колледжи',
            applications: 'Заявки',
            aiAlerts: 'AI Уведомления',
            alertsCenter: 'Центр уведомлений',
            markAllResolved: 'Отметить все как решенные',
            userDetails: 'Детали пользователя',
            editUser: 'Редактировать пользователя',
            deleteUser: 'Удалить пользователя',
            deleteUserConfirm: 'Вы уверены, что хотите удалить пользователя?',
            exportUsers: 'Экспорт пользователей',
            searchUsers: 'Поиск пользователей',
            filterByRole: 'Фильтр по роли',
            filterByStatus: 'Фильтр по статусу'
        },
        
        // AI Stavka
        aiStavka: {
            title: 'AI Балансировка ставок',
            recommendations: 'AI Рекомендации',
            applyAll: 'Применить все',
            applyRecommendation: 'Применить рекомендацию',
            recommendationApplied: 'Рекомендация успешно применена',
            balance: 'Баланс',
            optimality: 'Оптимальность',
            efficiency: 'Эффективность',
            settings: 'AI Настройки',
            sensitivity: 'AI Чувствительность',
            autoBalance: 'Автоматическая балансировка',
            notificationLevel: 'Уровень уведомлений',
            updateFrequency: 'Частота обновления',
            allNotifications: 'Все',
            criticalOnly: 'Только критические',
            highAndCritical: 'Высокие и критические',
            realtime: 'В реальном времени',
            hourly: 'Каждый час',
            daily: 'Ежедневно',
            balanceHistory: 'История баланса',
            lastWeek: 'Прошлая неделя',
            lastMonth: 'Прошлый месяц',
            yearToDate: 'С начала года',
            critical: 'Критический',
            high: 'Высокий',
            medium: 'Средний',
            low: 'Низкий',
            highImpact: 'Высокое воздействие',
            mediumImpact: 'Среднее воздействие',
            lowImpact: 'Низкое воздействие'
        },
        
        // System
        system: {
            title: 'Настройки системы',
            general: 'Общие настройки',
            security: 'Безопасность',
            notifications: 'Уведомления',
            siteName: 'Название сайта',
            siteEmail: 'Email адрес',
            maintenanceMode: 'Режим обслуживания',
            maxFileSize: 'Максимальный размер файла (МБ)',
            sessionTimeout: 'Таймаут сессии (минуты)',
            maxLoginAttempts: 'Максимальное количество попыток входа',
            twoFactorAuth: 'Двухфакторная аутентификация',
            passwordMinLength: 'Минимальная длина пароля',
            emailNotifications: 'Email уведомления',
            smsNotifications: 'SMS уведомления',
            pushNotifications: 'Push уведомления',
            systemStatus: 'Статус системы',
            apiServer: 'API Сервер',
            database: 'База данных',
            memory: 'Память',
            aiEngine: 'AI Движок',
            online: 'Онлайн',
            offline: 'Офлайн',
            settingsSaved: 'Настройки успешно сохранены'
        },
        
        // Errors
        errors: {
            required: 'Это поле обязательно для заполнения',
            invalidEmail: 'Неверный email адрес',
            invalidPhone: 'Неверный номер телефона',
            passwordTooShort: 'Пароль слишком короткий',
            passwordsDoNotMatch: 'Пароли не совпадают',
            fileTooLarge: 'Файл слишком большой',
            invalidFileType: 'Неверный тип файла',
            networkError: 'Ошибка сети',
            serverError: 'Ошибка сервера',
            unauthorized: 'Не авторизован',
            forbidden: 'Запрещено',
            notFound: 'Не найдено',
            unknownError: 'Неизвестная ошибка'
        }
    },
    
    en: {
        // Common
        common: {
            save: 'Save',
            cancel: 'Cancel',
            delete: 'Delete',
            edit: 'Edit',
            view: 'View',
            close: 'Close',
            confirm: 'Confirm',
            search: 'Search',
            filter: 'Filter',
            export: 'Export',
            import: 'Import',
            refresh: 'Refresh',
            loading: 'Loading...',
            noData: 'No data found',
            success: 'Success',
            error: 'Error',
            warning: 'Warning',
            info: 'Info',
            yes: 'Yes',
            no: 'No',
            ok: 'OK',
            back: 'Back',
            next: 'Next',
            previous: 'Previous',
            submit: 'Submit',
            reset: 'Reset',
            select: 'Select',
            selectAll: 'Select All',
            clear: 'Clear',
            apply: 'Apply',
            actions: 'Actions',
            status: 'Status',
            date: 'Date',
            time: 'Time',
            name: 'Name',
            email: 'Email',
            phone: 'Phone',
            address: 'Address',
            description: 'Description',
            active: 'Active',
            inactive: 'Inactive',
            pending: 'Pending',
            approved: 'Approved',
            rejected: 'Rejected',
            suspended: 'Suspended'
        },
        
        // Auth
        auth: {
            login: 'Login',
            logout: 'Logout',
            register: 'Register',
            forgotPassword: 'Forgot Password?',
            resetPassword: 'Reset Password',
            changePassword: 'Change Password',
            email: 'Email Address',
            password: 'Password',
            confirmPassword: 'Confirm Password',
            rememberMe: 'Remember Me',
            loginSuccess: 'Login successful',
            loginError: 'Invalid email or password',
            logoutConfirm: 'Are you sure you want to logout?',
            sessionExpired: 'Session expired. Please login again.'
        },
        
        // Dashboard
        dashboard: {
            title: 'Dashboard',
            welcome: 'Welcome',
            statistics: 'Statistics',
            recentActivity: 'Recent Activity',
            quickActions: 'Quick Actions',
            notifications: 'Notifications',
            noNotifications: 'No notifications',
            markAllRead: 'Mark all as read'
        },
        
        // Vacancies
        vacancies: {
            title: 'Vacancies',
            newVacancy: 'New Vacancy',
            editVacancy: 'Edit Vacancy',
            vacancyDetails: 'Vacancy Details',
            subject: 'Subject',
            region: 'Region',
            rate: 'Rate',
            school: 'School',
            status: 'Status',
            new: 'New',
            active: 'Active',
            closed: 'Closed',
            apply: 'Apply',
            applied: 'Applied',
            filterBy: 'Filter',
            sortBy: 'Sort',
            noVacancies: 'No vacancies found',
            applicationSubmitted: 'Application submitted successfully',
            applicationError: 'Error submitting application'
        },
        
        // Applications
        applications: {
            title: 'My Applications',
            myApplications: 'My Applications',
            applicationHistory: 'Application History',
            applicationDetails: 'Application Details',
            submitted: 'Submitted',
            pending: 'Pending',
            approved: 'Approved',
            rejected: 'Rejected',
            noApplications: 'No applications found',
            viewDetails: 'View Details',
            withdraw: 'Withdraw',
            withdrawConfirm: 'Are you sure you want to withdraw the application?'
        },
        
        // Test Center
        testCenter: {
            title: 'Test Center',
            availableTests: 'Available Tests',
            myTests: 'My Tests',
            startTest: 'Start Test',
            continueTest: 'Continue Test',
            testResults: 'Test Results',
            timeRemaining: 'Time Remaining',
            questions: 'Questions',
            answered: 'Answered',
            notAnswered: 'Not Answered',
            flagged: 'Flagged',
            submitTest: 'Submit Test',
            submitConfirm: 'Are you sure you want to submit the test?',
            testSubmitted: 'Test submitted successfully',
            warning: 'Warning! You attempted to leave the test window.',
            warningCount: 'You left the window too many times. Test will be automatically submitted!',
            autosave: 'Answers saved!'
        },
        
        // Profile
        profile: {
            title: 'Profile',
            personalInfo: 'Personal Information',
            editProfile: 'Edit Profile',
            changeAvatar: 'Change Avatar',
            fullName: 'Full Name',
            bio: 'About Me',
            education: 'Education',
            experience: 'Experience',
            skills: 'Skills',
            saveSuccess: 'Profile saved successfully',
            saveError: 'Error saving profile'
        },
        
        // Admin
        admin: {
            title: 'Super Admin Dashboard',
            users: 'Users',
            userManagement: 'User Management',
            systemSettings: 'System Settings',
            aiStavka: 'AI Stavka Balancing',
            statistics: 'Statistics',
            candidates: 'Candidates',
            schools: 'Schools',
            preschools: 'Preschools',
            colleges: 'Colleges',
            applications: 'Applications',
            aiAlerts: 'AI Alerts',
            alertsCenter: 'Alerts Center',
            markAllResolved: 'Mark all as resolved',
            userDetails: 'User Details',
            editUser: 'Edit User',
            deleteUser: 'Delete User',
            deleteUserConfirm: 'Are you sure you want to delete this user?',
            exportUsers: 'Export Users',
            searchUsers: 'Search Users',
            filterByRole: 'Filter by Role',
            filterByStatus: 'Filter by Status'
        },
        
        // AI Stavka
        aiStavka: {
            title: 'AI Stavka Balancing',
            recommendations: 'AI Recommendations',
            applyAll: 'Apply All',
            applyRecommendation: 'Apply Recommendation',
            recommendationApplied: 'Recommendation applied successfully',
            balance: 'Balance',
            optimality: 'Optimality',
            efficiency: 'Efficiency',
            settings: 'AI Settings',
            sensitivity: 'AI Sensitivity',
            autoBalance: 'Auto Balance',
            notificationLevel: 'Notification Level',
            updateFrequency: 'Update Frequency',
            allNotifications: 'All',
            criticalOnly: 'Critical Only',
            highAndCritical: 'High and Critical',
            realtime: 'Real-time',
            hourly: 'Hourly',
            daily: 'Daily',
            balanceHistory: 'Balance History',
            lastWeek: 'Last Week',
            lastMonth: 'Last Month',
            yearToDate: 'Year to Date',
            critical: 'Critical',
            high: 'High',
            medium: 'Medium',
            low: 'Low',
            highImpact: 'High Impact',
            mediumImpact: 'Medium Impact',
            lowImpact: 'Low Impact'
        },
        
        // System
        system: {
            title: 'System Settings',
            general: 'General Settings',
            security: 'Security',
            notifications: 'Notifications',
            siteName: 'Site Name',
            siteEmail: 'Email Address',
            maintenanceMode: 'Maintenance Mode',
            maxFileSize: 'Max File Size (MB)',
            sessionTimeout: 'Session Timeout (minutes)',
            maxLoginAttempts: 'Max Login Attempts',
            twoFactorAuth: 'Two-Factor Authentication',
            passwordMinLength: 'Password Min Length',
            emailNotifications: 'Email Notifications',
            smsNotifications: 'SMS Notifications',
            pushNotifications: 'Push Notifications',
            systemStatus: 'System Status',
            apiServer: 'API Server',
            database: 'Database',
            memory: 'Memory',
            aiEngine: 'AI Engine',
            online: 'Online',
            offline: 'Offline',
            settingsSaved: 'Settings saved successfully'
        },
        
        // Errors
        errors: {
            required: 'This field is required',
            invalidEmail: 'Invalid email address',
            invalidPhone: 'Invalid phone number',
            passwordTooShort: 'Password is too short',
            passwordsDoNotMatch: 'Passwords do not match',
            fileTooLarge: 'File is too large',
            invalidFileType: 'Invalid file type',
            networkError: 'Network error',
            serverError: 'Server error',
            unauthorized: 'Unauthorized',
            forbidden: 'Forbidden',
            notFound: 'Not found',
            unknownError: 'Unknown error'
        }
    }
};

class I18n {
    constructor() {
        this.currentLang = localStorage.getItem('language') || 'uz';
        this.translations = translations;
    }

    setLanguage(lang) {
        if (this.translations[lang]) {
            this.currentLang = lang;
            localStorage.setItem('language', lang);
            this.updatePage();
        }
    }

    getLanguage() {
        return this.currentLang;
    }

    t(key, params = {}) {
        const keys = key.split('.');
        let value = this.translations[this.currentLang];

        for (const k of keys) {
            if (value && value[k]) {
                value = value[k];
            } else {
                console.warn(`Translation missing: ${key} for language ${this.currentLang}`);
                return key;
            }
        }

        // Replace parameters
        if (typeof value === 'string' && Object.keys(params).length > 0) {
            return value.replace(/\{\{(\w+)\}\}/g, (match, key) => {
                return params[key] !== undefined ? params[key] : match;
            });
        }

        return value;
    }

    updatePage() {
        // Update all elements with data-i18n attribute
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const text = this.t(key);
            
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = text;
            } else {
                el.textContent = text;
            }
        });

        // Update title attributes
        document.querySelectorAll('[data-i18n-title]').forEach(el => {
            const key = el.getAttribute('data-i18n-title');
            el.title = this.t(key);
        });

        // Trigger custom event
        document.dispatchEvent(new CustomEvent('languageChanged', {
            detail: { language: this.currentLang }
        }));
    }

    // Get available languages
    getAvailableLanguages() {
        return Object.keys(this.translations);
    }

    // Get language name
    getLanguageName(lang) {
        const names = {
            uz: 'O\'zbek',
            ru: 'Русский',
            en: 'English'
        };
        return names[lang] || lang;
    }
}

// Global i18n instance
const i18n = new I18n();

// Initialize on load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        i18n.updatePage();
    });
} else {
    i18n.updatePage();
}

export { I18n, i18n, translations };
