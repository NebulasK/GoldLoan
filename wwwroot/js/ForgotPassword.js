var obj = {};
var OTPObj;
var timerInterval;
var countdown = 60;
var CheckMail = 0;
var OTPPhoneNo;
var OTPReq;
var otp = sessionStorage.getItem('otp');
var OTPHiddenNumber = sessionStorage.getItem('HiddenNumber');
var OTPPhoneNumber = sessionStorage.getItem('PhoneNumber');
var OTPMail = sessionStorage.getItem('Globemail');
var PageName = sessionStorage.getItem('PageName');
var MaskedMail = sessionStorage.getItem('MaskedMail');
var varUName = sessionStorage.getItem('varUName');
let timerId;
function showPassword(id) {
    const input = document.getElementById(id);
    input.type = 'text';
}

function hidePassword(id) {
    const input = document.getElementById(id);
    input.type = 'password';
}

$(document).ready(function () {
    $('#UNamepara').text("For UserName :" + varUName + "OTP has been sent to your registered mobile number and Email.");
    $('#phonepara').text(OTPHiddenNumber);
    $('#Mailpara').text(MaskedMail);

    startCountdown();

    const resendLink = document.getElementById('resendLink');
    resendLink.classList.add('disabled');
    resendLink.onclick = null;

    setTimeout(() => {
        resendLink.classList.remove('disabled');
        resendLink.onclick = resendOTP;
    }, 60000);
});

function startCountdown() {
    // Reset countdown and clear any existing timer
    clearInterval(timerInterval);
    countdown = 60;
    updateTimerDisplay();
    timerInterval = setInterval(() => {
        countdown--;
        updateTimerDisplay();
        if (countdown <= 0) {
            clearInterval(timerInterval);
            document.getElementById("timer").innerText = "You can generate a new OTP now.";
            otp = "";
            OTPObj = "";
        }
    }, 1000);
}

function updateTimerDisplay() {
    document.getElementById("timer").innerText = `Resend OTP in ${countdown} seconds`;
}

function resendOTP() {
    const resendLink = document.getElementById('resendLink');
    resendLink.classList.add('disabled');
    resendLink.onclick = null;
    event.preventDefault();
    CheckMailExist();
    generateRandomDigits();
    startCountdown();
    setTimeout(() => {
        resendLink.classList.remove('disabled');
        resendLink.onclick = resendOTP;
    }, 60000);
}

function CheckMailExist() {
    var obj = {};
    var TXTMail = OTPMail;
    obj.ValMail = TXTMail;
    var source = {};
    $.ajax({
        type: 'POST',
        dataType: 'json',
        async: false,
        url: 'WebService.asmx/CheckMailExist',
        data: JSON.stringify(obj),
        cache: false,
        contentType: 'application/json; charset=utf-8',
        success: function (data) {
            source = $.parseJSON(data.d);
            if (data.d == '[]') {
                CheckMail = 1;
            }            else {
                CheckMail = 0;
                $.each(source, function (index, element) {
                    OTPPhoneNo = element.ContactNo;
                    OTPReq = element.OTP_Request;
                    OTPMail = element.OTPEmail;
                });
            }
        },
        error: function (err) {
            alert('Error');
        }
    });
}

function generateRandomDigits() {
    if (CheckMail == 1) {
        document.getElementById('txtUserName').focus();
        return false;
    }
    OTPObj = Math.floor(1000 + Math.random() * 9000);
    OTPUpdate(OTPObj);
}

function OTPUpdate(OTP) {
    const numberString = OTPPhoneNo;
    const formattedNumber = `+91 XXXXXX${numberString.slice(-4)}`;
    var obj = {};
    obj.GetOTP = OTP;
    obj.strMobNo = OTPPhoneNo;
    obj.HiddenstrMobNo = formattedNumber;
    obj.strMail = OTPMail;

    $.ajax({
        type: 'POST',
        url: "WebService.asmx/OTPRequest",
        data: JSON.stringify(obj),
        contentType: "application/json; charset=utf-8",
        async: false,
        dataType: "json",
        success: function (data) {
            var data1 = data.d;   
        },
        error: function (xhr, status, error) {
            var err = eval("(" + xhr.responseText + ")");
            alert(err.Message);
        }
    });
}

$('#btnEnter').click(function () {
    if (document.getElementById("txtOTP").value == "") {
        document.getElementById('divError').innerHTML = "OTP can not be blank";
    }
    else if (1 == 1) {
        document.getElementById('txtNewPass').disabled = false;
        document.getElementById('txtConNewPass').disabled = false;
        const resendLink = document.getElementById('resendLink');
        resendLink.classList.add('disabled');
        clearInterval(timerInterval); // Stop the timer
        document.getElementById("timer").innerText = "OTP Confirmed";
    }
    else {
        document.getElementById('divError').innerHTML = "Invalid OTP Please Try Again !";
        setTimeout(() => {
            init();
        }, 3000);
    }
});

$('#btnSave').click(function () {
    var NewPassVar = document.getElementById("txtNewPass").value;
    var ConFirmPassVar = document.getElementById("txtConNewPass").value;
    if (NewPassVar == "" || ConFirmPassVar == "") {
        document.getElementById('divError').innerHTML = "Password can not be blank.";
        setTimeout(() => {
            init();
        }, 3000);
    }
    const password = document.getElementById("txtNewPass").value;
    const confirmPassword = document.getElementById("txtConNewPass").value;
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{12,}$/;
    if (!regex.test(NewPassVar)) {
        document.getElementById('PassdivError').innerHTML = "Password must be at least 12 characters long and include:\n- 1 uppercase letter\n- 1 lowercase letter\n- 1 number\n- 1 special character";
        setTimeout(() => {
            init();
        }, 3000);
        return false;
    }

    if (password !== confirmPassword) {
        document.getElementById('PassdivError').innerHTML = "Passwords do not match.";
        setTimeout(() => {
            init();
        }, 3000);
        return false;
    }

    UpdateNewPasswordUsingOTP();
});

function UpdateNewPasswordUsingOTP() {
    const password = document.getElementById("txtNewPass").value;
    const secretKey = "your-256-bit-secret";
    const encrypted = CryptoJS.AES.encrypt(password, secretKey).toString();
    var obj = {};
    obj.UserName = varUName;
    obj.strMobNo = OTPPhoneNumber;
    obj.NewPassword = encrypted;
    $.ajax({
        type: 'POST',
        url: "WebService.asmx/UpdateNewPasswordUsingOTP",
        data: {
            UserName : varUName,
            strMobNo : OTPPhoneNumber,
           NewPassword : encrypted
},
        contentType: "application/json; charset=utf-8",
        async: false,
        dataType: "json",
        success: function (data) {
            var data1 = data.d;
            document.getElementById('PassdivError').innerHTML = "Password Changed Successfully";
            setTimeout(() => {
                init();
                window.location.href = "Login.aspx";
            }, 1000);                 
        },
        error: function (xhr, status, error) {
            var err = eval("(" + xhr.responseText + ")");
            alert(err.Message);
        }
    });
}

function getOTP(Mobile) {
    obj.strMobNo = Mobile;
    $.ajax({
        url: "WebService.asmx/VerifyMobile",
        async: false,
        type: "POST",
        contentType: "application/json; charset=utf-8",
        data: JSON.stringify(obj),
        dataType: "json",
        success: function (data) {
            strOTP = $.parseJSON(data.d);
        }
    });
    return strOTP;
}

$(document).on("keypress", "#txtOTP", function (key) {
    if (event.which != 46 && (event.which < 47 || event.which > 59)) {
        event.preventDefault();
        if (event.which == 46) {
            event.preventDefault();
        }
    }
});

function CheckOTP() {
    var correctotp = false;
    if (strOTP == $("#txtOTP").val()) {
        correctotp = true;
    }
    if (correctotp == true) {
        window.location.href = "IndexDashboard.html";
    }
    else {
        alert('Invalid OTP');
    }
}

function ResendOTP() {
    strOTP = getOTP(Mobile);
    $('#lblstrOTP').text(strOTP);
}