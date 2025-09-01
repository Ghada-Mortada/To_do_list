//  لإظهار الإشعار على الصفحة وتشغيل الصوت
function showNotification(message, soundId) {
    // console.log("Displaying notification: ", message);
    var notification = document.getElementById("notification");
    var sound = document.getElementById(soundId);
    notification.textContent = message;
    notification.style.display = "block";
    sound.play();

    setTimeout(function() {
        notification.style.display = "none";
    }, 5000);
}

//  لحساب الفرق بين الوقت الحالي ووقت المهمة وإرجاعه بشكل مقروء
function getTimeRemaining(endTime) {
    // console.log("Calculating time remaining for: ", endTime);
    var now = new Date().getTime();
    var timeLeft = endTime - now;

    var minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    var seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
    // console.log(`Time remaining - Minutes: ${minutes}, Seconds: ${seconds}`);
    return { minutes, seconds };
}

// دالة لإضافة مهمة جديدة
function addTask() {
    var taskInput = document.getElementById("taskInput");
    var taskDate = document.getElementById("taskDate");
    var notifyTimeInput = document.getElementById("notifyTime");
    var taskList = document.getElementById("taskList");

    if (taskInput.value.trim() !== "" && taskDate.value.trim() !== "" && notifyTimeInput.value.trim() !== "") {
        var li = document.createElement("li");
        li.textContent = `${taskInput.value} (ينتهي في ${new Date(taskDate.value).toLocaleString()})`;

        var deleteButton = document.createElement("button");
        deleteButton.textContent = "حذف";
        deleteButton.onclick = function() {
            taskList.removeChild(li);
        };

        deleteButton.setAttribute('aria-label', 'حذف المهمة ' + taskInput.value);

        li.appendChild(deleteButton);
        taskList.appendChild(li);

        // إعداد المؤقت للإشعارات
        var endTime = new Date(taskDate.value).getTime();
        var notifyTime = parseInt(notifyTimeInput.value, 10) * 60000; // تحويل الدقائق إلى ميلي ثانية

        // إرسال إشعار قبل انتهاء الوقت
        setTimeout(() => {
            showNotification(`المهمة "${taskInput.value}" ستنتهي خلال ${notifyTimeInput.value} دقائق.`, "notifySound");
        }, endTime - Date.now() - notifyTime);

        // إرسال إشعار عند انتهاء الوقت
        setTimeout(() => {
            showNotification(`المهمة "${taskInput.value}" قد انتهت.`, "endSound");
        }, endTime - Date.now());

        taskInput.value = "";
        taskDate.value = "";
        notifyTimeInput.value = "";
    } else {
        alert("يرجى إدخال المهمة وتحديد التاريخ والوقت ووقت الإشعار.");
    }
}

// التحقق من دعم المتصفح لواجهة التعرف على الصوت
if ('webkitSpeechRecognition' in window) {
    var recognition = new webkitSpeechRecognition();
    recognition.lang = "ar-SA"; // تحديد لغة التعرف على الصوت إلى العربية

    // دالة تبدأ التعرف على الصوت
    function startRecognition() {
        recognition.start();
    }

    // عند التعرف على الصوت بنجاح
    recognition.onresult = function(event) {
        var taskInput = document.getElementById("taskInput");
        taskInput.value = event.results[0][0].transcript;
    };

    // التعامل مع أخطاء التعرف على الصوت
    recognition.onerror = function(event) {
        console.error("Error occurred in recognition: ", event.error);
    };

    recognition.onend = function() {
        console.log("Speech recognition service disconnected");
    };

    recognition.onaudiostart = function() {
        console.log("Audio capturing started");
    };

    recognition.onaudioend = function() {
        console.log("Audio capturing ended");
    };
} else {
    // console.log("Browser does not support speech recognition");
    alert("متصفحك لا يدعم التعرف على الصوت");
}
