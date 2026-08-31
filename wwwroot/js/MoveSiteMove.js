let ClientName;
let editUserCode;
var formValidated;
var BranchCheck = 0;
var DvrIPCheck = 0;
var PanelIPCheck = 0;
var currentStatus;

// Save Update button hide show
$(document).ready(function () {

    editUserCode = sessionStorage.getItem("EditUserCode");

    LoadUpdateForm();

    loadState();
    $("#ddlClient").attr("disabled", true);
    $("#undermaintaince").attr("disabled", true);
    $("#sitename").attr("disabled", true);
    $("#BranchCode").attr("disabled", true);
    $("#address").attr("disabled", true);
    $("#twowaynumber").attr("disabled", true);
    $("#ddlstate").attr("disabled", true);
    $("#Zone").attr("disabled", true);
    $("#city").attr("disabled", true);
    $("#twowaynumber2").attr("disabled", true);
    $("#ddldvrmodel").attr("disabled", true);
    $("#DvrIP").attr("disabled", true);
    $("#DvrPort").attr("disabled", true);
    $("#ddldvr").attr("disabled", true);
    $("#username").attr("disabled", true);
    $("#password").attr("disabled", true);
    $("#PanelID").attr("disabled", true);
    $("#panelip").attr("disabled", true);
});

// Move Button Click
$("#moveBtn").click(function () {
    Move();
});

// Cancel button click
$("#cancelBtn").click(function () {
    window.location.href = "/MoveSite/MoveSite?t=" + new Date().getTime();
});

// ======================================================
// Check Branch Code Is Unique
// ======================================================
function CheckBranchCodeIsUnique() {

    $.ajax({
        url: "/Site/CheckBranchCodeIsUnique",
        type: "GET",
        data: {
            BranchCode: $("#BranchCode").val(),
            ClientValue: $("#ddlClient").val()
        },
        success: function (response) {
            BranchCheck = response.Header;
        },
        error: function () {
            alert("Unable to check branch code.");
        }
    });
}

// ======================================================
// Check is Number Key
// ======================================================
function isNumberKey(evt) {
    var charCode = (evt.which) ? evt.which : event.keyCode
    if (charCode > 31 && (charCode < 48 || charCode > 57))
        return false;

    return true;
}

// ======================================================
// Check Dvr IP Is Unique
// ======================================================

function CheckDvrIPIsUnique() {

    $.ajax({
        url: "/Site/CheckDvrIPIsUnique",
        type: "GET",
        data: {
            DvrIP: $("#DvrIP").val()
        },
        success: function (response) {
            DvrIPCheck = response.Header;
        },
        error: function () {
            alert("Unable to check DVR IP.");
        }
    });
}

// ======================================================
// Check Panel IP Is Unique
// ======================================================
function CheckPanelIPIsUnique() {

    $.ajax({
        url: "/Site/CheckPanelIPIsUnique",
        type: "GET",
        data: {
            PanelIP: $("#panelip").val()
        },
        success: function (response) {
            PanelIPCheck = response.Header;
        },
        error: function () {
            alert("Unable to check Panel IP.");
        }
    });
}

// ======================================================
// VALIDATION
// ======================================================

function validateForm() {
    formValidated = false;
    var ipformat = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;

    var ddlClient = $("#ddlClient").val();

    if (ddlClient == 0) {
        alert("Select Client");
        $("#ddlClient").focus();
        return false;
    }

    var site = $("#sitename").val();
    if (site == "") {
        alert("Enter Site Name");
        $("#sitename").focus();
        return false;
    }

    var BranchCode = $("#BranchCode").val();
    if (BranchCode = "") {
        alert("Enter BranchCode");
        $("#BranchCode").focus();
        return false;
    }

    var address = $("#address").val();
    if (address == "") {
        alert("Enter address");
        $("#address").focus();
        return false;
    }

    var ddlstate = $("#ddlstate").val();

    var ddlstate = $("#ddlstate");
    var selectedText = ddlstate.options[ddlstate.selectedIndex].text;

    if (selectedText == "") {
        alert("Please select State");
        $("#ddlstate").focus();
        return false;
    }

    var ddldvrmodel = $("#ddldvrmodel").val();
    if (ddldvrmodel == "") {
        alert(" Select DVRModel");
        $("#ddldvrmodel").focus();
        return false;
    }

    var dvrip = $("#DvrIP").val();
    var dvripCheck = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(dvrip);

    if (dvrip == "") {
        alert("Please Enter DVRIP");
        $("#DvrIP").focus();
        return false;
    }

    if (dvripCheck == false) {
        alert("Enter Correct DVR IP");
        $("#DvrIP").focus();
        return false;
    }

    CheckDvrIPIsUnique();
    if (DvrIPCheck == 1) {
        alert("DVR IP already exsists.");
        $("#DvrIP").focus();
        return false;
    }

    var DvrPort = $("#DvrPort").val();
    if (DvrPort == "") {
        alert("Enter DvrPort");
        $("#DvrPort").focus();
        return false;
    }

    var ddldvr = $("#ddldvr").val();
    if (ddldvr == 0) {
        alert("Select No Of Camera");
        $("#ddldvr").focus();
        return false;
    }

    var username = $("#username").val();
    if (username == "") {
        alert("Enter User Name");
        $("#username").focus();
        return false;
    }
    var password = $("#password").val();
    if (password == "") {
        alert("Enter password");
        $("#password").focus();
        return false;
    }

    var PanelID = $("#PanelID").val();

    if (PanelID == "") {
        alert("Enter PanelID");
        $("#PanelID").focus();
        return false;
    }

    var panelip = $("#panelip").val();
    var panelIdCheck = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(panelip);

    if (panelip == "") {
        alert("Enter PanelIP");
        $("#panelip").focus();
        return false;
    }

    if (panelIdCheck == false) {
        alert("Enter Correct PanelIP");
        $("#panelip").focus();
        return false;
    }

    CheckPanelIPIsUnique();
    if (PanelIPCheck == 1) {
        alert("Panel IP already exsists.");
        $("#panelip").focus();
        return false;
    }

    var altdvr = $("#altdvr").val();
    var altdvrCheck = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(altdvr);

    if (altdvrCheck == false && altdvr != "") {
        alert("You have entered an invalid Alternate DVR IP address!");
        $("#altdvr").focus();
        return false;
    }

    var altpanel = $("#altpanel").val();
    var altpanelCheck = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(altpanel);

    if (altpanelCheck == false && altpanel != "") {
        alert("You have entered an invalid Alternate Panel IP address!");
        $("#altpanel").focus();
        return false;
    }

    var DoorCamera1 = $("#DoorCamera1").val();
    if (DoorCamera1 == "") {
        alert("Enter DoorCamera1");
        $("#DoorCamera1").focus();
        return false;
    }

    var Activechannels = $("#Activechannels").val();
    if (Activechannels == "") {
        alert("Enter Activechannels");
        $("#Activechannels").focus();
        return false;
    }

    if (Activechannels > 0 && ddldvr > 0) {
        if (parseInt(Activechannels) > parseInt(ddldvr)) {
            alert("Activechannels should be less or equal to DVR channels");
            $("#Activechannels").focus();
            return false;
        }
    }

    var emailList = $("#txtEmail").val();
    var emails = emailList.replace(/\s/g, '').split(",");
    var valid = true;
    var regex = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

    for (var i = 0; i < emails.length; i++) {
        if (emails[i] == "" || !regex.test(emails[i])) {
            alert("Enter valid Emails!");
            $("#txtEmail").focus();
            return false;
        }
    }

    formValidated = true;
}

function LoadUpdateForm() {
    $.ajax({
        url: "/MoveSite/getloadforupdate",
        type: "GET",
        data: {
            SrNo: editUserCode
        },
        success: function (response) {
            $("#sitename").val(response[0].sitename);
            $("#DvrIP").val(response[0].dvrip);
            $("#address").val(response[0].address);
            $("#DvrPort").val(response[0].dvrport);
            $("#BranchCode").val(response[0].branchcode);
            $("#ddldvrmodel").val(response[0].dvrmodel);
            $("#DvrIP").val(response[0].dvrip);
            $("#PanelID").val(response[0].panelid);
            $("#DvrPort").val(response[0].dvrport);
            $("#ddldvr").val(response[0].noofcamera);
            $("#ddlstate option:selected").text(response[0].state);
            $("#Zone").val(response[0].zone);
            $("#panelip").val(response[0].panelip);
            $("#username").val(response[0].dvruser);
            $("#password").val(response[0].dvrpass);
            $("#Text1").val(response[0].stateid);
            $("#ddlClient").val(response[0].clientsite);
            $("#city").val(response[0].city);
            $("#twowaynumber").val(response[0].twowaynumber);
            $("#twowaynumber2").val(response[0].twowaynumbeR2);
            currentStatus = response[0].undermaintaince;
        },
        error: function () {
            alert("Unable to check Panel IP.");
        }
    });
};


// ======================================================
// Move Site
// ======================================================

function Move() {

    $.ajax({
        url: "/MoveSite/AddEditMoveSite",
        type: "POST",
        data: {
            PanelSrNo: editUserCode,
            Old_Status: currentStatus,
            New_Status : $('#cmbStatus').val(),
            Remark : $('#txtRemark').val()
        },
        success: function (res) {
            if (res.success) {
                alert(res.message);
                window.location.href = "/MoveSite/MoveSite?t=" + new Date().getTime();
            }
            else {
                alert(res.message);
            }
        },
        error: function () {
            alert("Unable to check Panel IP.");
        }
    });
}

// ======================================================
// LOAD State
// ======================================================
function loadState() {

    $.ajax({
        url: "/Site/GetListState",
        type: "GET",
        success: function (response) {
            var ddl = $("#ddlstate");
            ddl.empty();
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.statecode,
                        text: item.statename
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load state.");
        }
    });
}
