let CheckMail = 0;
let OTPPhoneNo = "";
let PageName = "";
let OTPMail = "";
let OTPReq = "";
let OTPObj = "";

/* =========================================================
   FORGOT PASSWORD - REQUEST OTP
   ========================================================= */
function ForgotPasswordOTP() {
    debugger
    // First check whether email exists
    CheckMailExist();
}

/* =========================================================
   CHECK EMAIL EXISTS
   ========================================================= */
function CheckMailExist() {
    debugger;
    var email = $("#EMail").val();
    if (!email || email.trim() === "") {
        $("#EMail").focus();
        alert("Please enter your email address.");
        return false;
    }

    $.ajax({
        url: '/Account/CheckMailExist',
        type: 'GET',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            EMail: email
        },
        success: function (res) {
            console.log("CheckMailExist Response:", res);
            if (res && res.length !== 0) {
                CheckMail = 0;
                // IMPORTANT:
                // Use "res", not "response"
                $.each(res, function (i, item) {
                    OTPPhoneNo = item.contactno || "";
                    OTPMail = item.otpemail || "";
                    OTPReq = item.otprequest || "";
                });
                console.log("OTPPhoneNo:", OTPPhoneNo);
                console.log("OTPMail:", OTPMail);
                console.log("OTPReq:", OTPReq);
                // Now generate OTP
                generateRandomDigits();
            } else {
                CheckMail = 1;
                alert("Email address does not exist.");
                $("#EMail").focus();
            }
        },
        error: function (xhr, status, error) {
            console.log("CheckMailExist Error:", xhr.responseText);
            alert("Something went wrong while checking email.");
            $("#EMail").focus();
        }
    });
    return true;
}

/* =========================================================
   GENERATE OTP
   ========================================================= */
function generateRandomDigits() {
    debugger;
    if (CheckMail === 1) {
        $("#EMail").focus();
        return false;
    }

    // Validate email
    if (!OTPMail || OTPMail.trim() === "") {
        alert("Email address is not available for OTP.");
        $("#EMail").focus();
        return false;
    }

    // Validate mobile number
    if (!OTPPhoneNo || OTPPhoneNo.trim() === "") {
        alert("Mobile number is not available for OTP.");
        return false;
    }

    // Generate 4 digit OTP
    OTPObj = Math.floor(1000 + Math.random() * 9000);
    console.log("Generated OTP:", OTPObj);
    // Store OTP in session storage
    sessionStorage.setItem("otp", OTPObj);
    // Send OTP
    OTPUpdate(OTPObj);
    return true;
}

/* =========================================================
   SEND OTP
   ========================================================= */
function OTPUpdate(OTP) {
    debugger;
    console.log("OTPUpdate called with OTP:", OTP);

    /* -----------------------------------------------------
       Validate OTP Email
       ----------------------------------------------------- */
    if (!OTPMail || OTPMail.trim() === "") {
        document.getElementById("divError").innerHTML = "Email for OTP is not available. Please contact administrator.";
        return false;
    }

    /* -----------------------------------------------------
       Validate Mobile Number
       ----------------------------------------------------- */
    if (!OTPPhoneNo || OTPPhoneNo.trim() === "") {
        document.getElementById("divError").innerHTML = "Mobile number for OTP is not available. Please contact administrator.";
        return false;
    }

    /* -----------------------------------------------------
       MASK EMAIL
       Example:
       abcdef@gmail.com
       becomes:
       a*****@g*****.com
       ----------------------------------------------------- */

    var emailParts = OTPMail.split("@");
    if (emailParts.length !== 2) {
        alert("Invalid email address.");
        return false;
    }

    var user = emailParts[0];
    var domain = emailParts[1];
    var domainParts = domain.split(".");
    var maskedUser = "";
    if (user.length > 0) {
        maskedUser = user[0] + "*".repeat(Math.max(0, user.length - 1));
    }

    var maskedDomain = "";
    if (domainParts.length >= 2) {
        var domainName = domainParts.slice(0, -1).join(".");
        var tld = domainParts[domainParts.length - 1];
        if (domainName.length > 0) {
            maskedDomain = domainName[0] + "*".repeat(Math.max(0, domainName.length - 1)) + "." + tld;
        }
        else {
            maskedDomain = tld;
        }
    } else {
        maskedDomain = domain;
    }

    var MaskedMail = maskedUser + "@" + maskedDomain;

    /* -----------------------------------------------------
       MASK MOBILE NUMBER
       Example:
       9876543210
       becomes:
       +91 XXXXXX3210
       ----------------------------------------------------- */

    var numberString = String(OTPPhoneNo);
    var formattedNumber = "";
    if (numberString.length >= 4) {
        formattedNumber = "+91 XXXXXX" + numberString.slice(-4);
    } else {
        formattedNumber = "+91 " + numberString;
    }

    /* -----------------------------------------------------
       SESSION STORAGE
       ----------------------------------------------------- */

    sessionStorage.setItem("HiddenNumber", formattedNumber);
    sessionStorage.setItem("PhoneNumber", numberString);
    var Globemail = $("#EMail").val();
    sessionStorage.setItem("Globemail", Globemail);
    sessionStorage.setItem("PageName", PageName);
    sessionStorage.setItem("OTPMail", OTPMail);
    sessionStorage.setItem("MaskedMail", MaskedMail);
    var userNameElement = document.getElementById("txtUserName");

    if (userNameElement) {
        sessionStorage.setItem("varUName", userNameElement.value);
    }

    /* -----------------------------------------------------
       OTP DATA
       ----------------------------------------------------- */

    var obj = {};
    obj.GetOTP = OTP;
    obj.strMobNo = OTPPhoneNo;
    obj.HiddenstrMobNo = formattedNumber;
    obj.strMail = OTPMail;
    console.log("OTP Request Data:", obj);

    /* -----------------------------------------------------
       SEND OTP TO SERVER
       ----------------------------------------------------- */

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
            // IMPORTANT:
            // Use ":" instead of "="
            GetOTP: OTP,
            strMobNo: OTPPhoneNo,
            HiddenstrMobNo: formattedNumber,
            strMail: OTPMail
        },
        success: function (res) {
            console.log("OTPRequest Response:", res);
            var data1 = res;
            /*
             * If your controller returns:
             *
             * {
             *     success: true,
             *     message: "OTP sent successfully"
             * }
             */
            if (res && res.success === false) {
                alert(res.message || "Unable to send OTP.");
                return;
            }

            // OTP successfully requested
            console.log("OTP sent successfully.");

            /*
             * If you have an OTP popup/modal,
             * open it here.
             *
             * Example:
             *
             * $("#otpModal").modal("show");
             */
        }, error: function (xhr, status, error) {
            console.log("OTPRequest Error:", error);
            console.log("OTPRequest Response:", xhr.responseText);

            var message = "Something went wrong while requesting OTP.";

            try {
                var err = JSON.parse(xhr.responseText);
                if (err.Message) {
                    message = err.Message;
                } else if (err.message) {
                    message = err.message;
                }
            } catch (e) {
                console.log("Unable to parse error response.", e);
            }
            alert(message);
        }
    });
    return true;
}