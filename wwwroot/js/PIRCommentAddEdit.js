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
    PIRCommentAdd();
});

// Cancel button click
$("#cancelBtn").click(function () {
    window.location.href = "/PIRComment/PIRComment?t=" + new Date().getTime();
});

// Load code wise data
function loadData(editUserCode) {
    $.ajax({
        url: "/PIRComment/GetPIRCommentData",
        type: "GET",
        data: {
            code: editUserCode
        },
        success: function (res) {
            $("#txtComment").val(res[0].comments)
            $("input[name='activate'][value='" + res[0].isactive + "']")
                .prop("checked", true);
        }
    });
}

// Save And Update
function PIRCommentAdd() {

    var ADComment = $("#txtComment").val();

    if (ADComment == "") {
        alert("Please Enter Comment.");
        $("#txtComment").focus();
        return;
    }
    editUserCode = sessionStorage.getItem("EditUserCode");
    $.ajax({
        url: '/PIRComment/AddEditPIRComment',
        type: 'POST',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            Comments: $("#txtComment").val(),
            TYPE: "AD",
            IsActive: $('#active').is(':checked') ? 1 : 0,
            editUserCode: editUserCode
        },
        success: function (res) {
            if (res.success) {
                alert(res.message);
                window.location.href = "/PIRComment/PIRComment?t=" + new Date().getTime();
            }
            else {
                alert(res.message);
            }
        },
        error: function () {
            alert("Something went wrong.");
            $("#txtComment").focus();

        }
    });

}
