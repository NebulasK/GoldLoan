let ClientName;
let editUserCode;
// Save Update button hide show
$(document).ready(function () {

    editUserCode = sessionStorage.getItem("EditUserCode");
    if (editUserCode) {
        $("#saveBtn").html('<i class="bi bi-save"></i> Update');
        loadData(editUserCode);
    }
    else {
        $("#saveBtn").html('<i class="bi bi-save"></i> Save');
    }
});

// Save Edit Button Click
$("#saveBtn").click(function () {
    ADUserAdd();
});

// Cancel button click
$("#cancelBtn").click(function () {
    window.location.href = "/ADUser/ADUser?t=" + new Date().getTime();
});

// Load code wise data
function loadData(editUserCode) {
    $.ajax({
        url: "/ADUser/GetADUserData",
        type: "GET",
        data: {
            code: editUserCode
        },
        success: function (res) {
            $("#txtName").val(res[0].name);
            $("#txtLogin").val(res[0].login)
            $("input[name='activate'][value='" + res[0].isactive + "']")
                .prop("checked", true);
        }
    });
}

// Save And Update
function ADUserAdd() {

    var ADUserName = $("#txtName").val();
    var ADUserNameLogin = $("#txtLogin").val();

    if (ADUserName == "") {
        alert("Please Enter Name.");
        $("#txtName").focus();
        return;
    }

    if (ADUserNameLogin == "") {
        alert("Please Enter Login.");
        $("#txtLogin").focus();
        return;
    }

    editUserCode = sessionStorage.getItem("EditUserCode");
    $.ajax({
        url: '/ADUser/AddEditADUser',
        type: 'POST',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            Name: $("#txtName").val(),
            Login: $("#txtLogin").val(),
            IsActive: $('#active').is(':checked') ? 1 : 0,
            editUserCode: editUserCode
        },
        success: function (res) {
            if (res.success) {
                alert(res.message);
                window.location.href = "/ADUser/ADUser?t=" + new Date().getTime();
            }
            else {
                alert(res.message);
            }
        },
        error: function(xhr) {
    console.log(xhr.responseJSON);
    alert(xhr.responseJSON.message);
}
    });

}
