var UserCode = 0;
var OldPassCheck = 0;

// Save Edit Button Click
$("#saveBtn").click(function () {
    Save();
});

async function CheckOldPasswordCorect(callback) {

    OldPassCheck = 0;

    $.ajax({
        url: '/ChangePassword/CheckOldPasswordCorect',
        type: 'GET',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            OldPass: $("#txtOldPass").val(),
            UserCode: sessionStorage.getItem("GlobalLogin")
        },
        success: function (res) {
            OldPassCheck = res;
            if (OldPassCheck == 1) {
                callback(true);
            } else {
                callback(false);
            }            
        },
        error: function () {
            alert("Something went wrong.");
            $("#txtOldPass").focus();
            callback(false);
        }
    });
}

async function Save() {

    var txtOldPass = $("#txtOldPass").val();
    var txtNewPass1 = $("#txtNewPass1").val();
    var txtNewPass2 = $("#txtNewPass2").val();

    if (txtOldPass == "") {
        alert("Please Enter Old Password.");
        $("#txtOldPass").focus();
        return false;
    }

    if (OldPassCheck == 1) {
        alert("Invalid Old Password. Please Check.");
        $("#txtOldPass").focus();
        return false;
    }

    if (txtNewPass1 == "") {
        alert("Please Enter New Password.");
        $("#txtNewPass1").focus();
        return false;
    }

    if (txtNewPass2 == "") {
        alert("Please Confirm New Password.");
        $("#txtNewPass2").focus();
        return false;
    }

    if (txtNewPass1 != txtNewPass2) {
        alert("New Password and Confirm Password do not match. Please Check.");
        $("#txtNewPass2").focus();
        return false;
    }

    await CheckOldPasswordCorect();

    if (sessionStorage.getItem('GlobalLogin') != null) {

        $.ajax({
            url: '/ChangePassword/UpdatePassword',
            type: 'POST',
            cache: false,
            headers: {
                "Cache-Control": "no-cache, no-store, must-revalidate",
                "Pragma": "no-cache",
                "Expires": "0"
            },
            data: {
                UserCode : sessionStorage.getItem('GlobalLogin'),
                OldPass : txtOldPass,
                NewPass : txtNewPass1
            },
            success: function (res) {
                if (res.success) {
                    alert(res.message);
                    window.location.href = "/ChangePassword/ChangePassword?t=" + new Date().getTime();
                }
                else {
                    alert(res.message);
                }
            },
            error: function () {
                alert("Something went wrong.");
                $("#txtOldPass").focus();

            }
        });
    }
}