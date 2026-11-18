var obj = {};
var OTPObj;
var timerInterval;
var countdown = 60;
var CheckMail = 0;
var OTPPhoneNo;
var OTPReq;
var PageName;
var OTPMail;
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

    $('#displayUserName').text(varUName);
    $('#maskedMobile').text(OTPHiddenNumber);
    $('#maskedEmail').text(MaskedMail);
    // startTimer();
    const resendLink = document.getElementById('resendLink');
    resendLink.classList.add('disabled');
    resendLink.onclick = null;

    setTimeout(() => {
        resendLink.classList.remove('disabled');
        resendLink.onclick = resendOTP;
    }, 60000);
});

function ForgotPasswordOTP() {

    CheckMailExist();

    if (CheckMail != 1) {
        generateRandomDigits();
    }
}

function resendOTP() {

    const resendLink = document.getElementById('resendLink');
    resendLink.classList.add('disabled');
    resendLink.onclick = null;

    //alert('OTP has been resent!'); // Placeholder action
    CheckMailExist();
    generateRandomDigits();

    // startTimer();

    setTimeout(() => {
        // resendLink.classList.remove('disabled');
        resendLink.onclick = resendOTP;
    }, 60000);
}

function CheckMailExist() {
    // Get email from the login textbox
    var email = $("#EMail").val();

    // Validate empty email
    if (email === "") {
        alert("Please enter your email ID first.");
        $("#EMail").focus();
        return false;
    }

    // Validate email format
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        alert("Please enter a valid email ID.");
        $("#EMail").focus();
        return false;
    }

    // Check email in the database
    $.ajax({
        url: '/Account/CheckForgotPasswordEmail',
        type: 'POST',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            email: email
        },
        success: function (res) {
            CheckMail = 0;

            if (res.success === true) {
                OTPPhoneNo = res.data.contactno;
                PageName = res.data.pagename;
                OTPMail = res.data.otpemail;
                OTPReq = res.data.otprequest;
                sessionStorage.setItem('varUName', res.data.firstname);
                var Globemail = $("EMail").val();
                sessionStorage.setItem('Globemail', Globemail);
                // Email exists: navigate to Forgot Password
                // window.location.href = "/Account/ForgotPassword";
            } else {
                CheckMail = 1;
                // Email does not exist
                alert(res.message || "Email ID does not exist.");
                return false;
            }
        },
        error: function (xhr) {
            alert("Unable to verify email ID. Please try again.");
        }
    });
}

function generateRandomDigits() {

    if (CheckMail == 1) {
        document.getElementById('EMail').focus();
        return false;
    }

    OTPObj = Math.floor(1000 + Math.random() * 9000);
    sessionStorage.setItem('otp', OTPObj);
    OTPUpdate(OTPObj);
}

function OTPUpdate(OTP) {

    if (OTPMail == null) {
        document.getElementById('errorMessage').innerHTML = "Email or Phone No. for OTP is not valid contact administrator";
    }

    const [user, domain] = OTPMail.split('@');
    const domainParts = domain.split('.');
    const domainNameParts = domainParts.slice(0, -2);
    const tldParts = domainParts.slice(-2); // e.g., ['co', 'in']
    const domainName = domainNameParts.join('.');
    const maskedDomain = domainName ? domainName[0] + '*'.repeat(Math.max(0, domainName.length - 1)) : '';
    const maskedFullDomain = maskedDomain ? `${maskedDomain}.${tldParts.join('.')}` : tldParts.join('.');
    const maskedUser = user[0] + '*'.repeat(Math.max(0, user.length - 1));
    var MaskedMail = `${maskedUser}@${maskedFullDomain}`;
    const numberString = OTPPhoneNo;
    const formattedNumber = `+91 XXXXXX${numberString.slice(-4)}`;
    sessionStorage.setItem('HiddenNumber', formattedNumber);
    sessionStorage.setItem('PhoneNumber', numberString);
    sessionStorage.setItem('PageName', PageName);
    sessionStorage.setItem('OTPMail', OTPMail);
    sessionStorage.setItem('MaskedMail', MaskedMail);
    sessionStorage.setItem('varUName', $("#EMail").val());

    $.ajax({
        url: '/Account/OTPRequest',
        type: 'POST',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            GetOTP: OTP,
            strMobNo: '8788241805',
            // strMobNo: OTPPhoneNo,
            HiddenstrMobNo: formattedNumber,
            strMail: OTPMail
        },
        success: function (res) {
            window.location.href = "/Account/ForgotPassword";
            var data1 = data.d;
        },
        error: function (xhr, status, error) {
            var err = eval("(" + xhr.responseText + ")");
            alert(err.Message);
        }
    });
}