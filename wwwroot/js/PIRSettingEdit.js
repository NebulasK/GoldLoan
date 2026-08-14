let ClientName;
let editUserCode;
// Save Update button hide show
$(document).ready(function () {
    
    editUserCode = sessionStorage.getItem("EditUserCode");
        loadData(editUserCode);
        $("#clientDropdown").prop("disabled", true);
        $("#saveBtn").html('<i class="bi bi-save"></i> Save');

});

// Save Edit Button Click
$("#saveBtn").click(function () {
    PIRSettingAdd();
});

// Cancel button click
$("#cancelBtn").click(function () {
    window.location.href = "/PIRSetting/PIRSetting?t=" + new Date().getTime();
});

// Load code wise data
function loadData(editUserCode) {
    $.ajax({
        url: "/PIRSetting/GetCodePIRSetting",
        type: "GET",
        data: {
            code: editUserCode
        },
        success: function (res) {
            $("#txtMotionPanelFrom").val(res[0].motionfromtime);
            $("#txtMotionPanelTo").val(res[0].motiontotime);
            $("#clientDropdown").val(res[0].clientname);
        }
    });
}

// Save And Update
function PIRSettingAdd() {

    var fromTime = $("#txtMotionPanelFrom").val();
    var toTime = $("#txtMotionPanelTo").val();

    if (fromTime == "") {
        alert("Please Enter From Time.");
        $("#txtMotionPanelFrom").focus();
        return;
    }

    if (toTime == "") {
        alert("Please Enter To Time.");
        $("#txtMotionPanelTo").focus();
        return;
    }

    editUserCode = sessionStorage.getItem("EditUserCode");
    $.ajax({
        url: '/PIRSetting/UpdatePIRSetting',
        type: 'POST',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            Timer1: $("#txtMotionPanelFrom").val(),
            Timer2: $("#txtMotionPanelTo").val(),
            Code: editUserCode
        },
        success: function (res) {
            if (res.success) {
                alert(res.message);
                window.location.href = "/PIRSetting/PIRSetting?t=" + new Date().getTime();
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
