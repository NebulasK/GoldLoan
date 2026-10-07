let ClientName;
let editUserCode;
let tableData = [];
let editingSrNo = null;
let BranchCheck = 0;
let DvrIPCheck = 0;
let PanelIPCheck = 0;
let DvrIPPortCheck = 0;
let globalHasPanel = 1;
const TOTAL_CAMERAS = 32;
let dvrList = [];
let editDVRIndex = -1;
let isDVRAdding = false;
let dvrPortResponse = 0
/* =====================================================
          SELECTED CAMERAS
   ===================================================== */
let selectedCameras = new Set();

/* =====================================================
   DOM ELEMENTS
===================================================== */
const cameraItems = document.querySelectorAll(".camera-item");
const clearAllBtn = document.getElementById("clearAllBtn");

// ======================================================
// DOCUMENT READY
// ======================================================
$(document).ready(function () {
    editUserCode = sessionStorage.getItem("EditUserCode");
    $("#dVRChannels").val("");
    loadState();
    loadServiceEngineer();
    loadPanelType();
    loadDVRModel();
    loadType();
    updateUI();
    if (editUserCode) {
        $("#saveBtn").html('<i class="bi bi-save"></i> Update');
        $("#subaddBtn").hide();
    }
    else {
        $("#saveBtn").html('<i class="bi bi-save"></i> Save');
        $("#subaddBtn").show();
    }
    if (editUserCode != null) {
        getloadforupdate(editUserCode);
    }
});

// ======================================================
// LOAD State
// ======================================================
function loadState() {
    $.ajax({
        url: "/Site/GetListState",
        type: "GET",
        success: function (response) {
            var ddl = $("#state");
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

// ======================================================
// LOAD Service Engineer
// ======================================================
function loadServiceEngineer() {
    $.ajax({
        url: "/Site/GetListServiceEngineer",
        type: "GET",
        success: function (response) {
            var ddl = $("#ServiceEngineer");
            ddl.empty();
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.code,
                        text: item.name
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load Service Engineer.");
        }
    });
}

// ======================================================
// LOAD Panel Type
// ======================================================
function loadPanelType() {
    $.ajax({
        url: "/Site/GetListPanelType",
        type: "GET",
        success: function (response) {
            var ddl = $("#panelType");
            ddl.empty();
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.panelmodel,
                        text: item.panelmodel
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load Panel Type.");
        }
    });
}

// ======================================================
// LOAD DVR Model
// ======================================================
function loadDVRModel() {
    $.ajax({
        url: "/Site/GetListDVRModel",
        type: "GET",
        success: function (response) {
            var ddl = $("#dVRModel");
            var ddl1 = $("#dVRModelchild");
            ddl.empty();
            ddl1.empty();
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.dvrmodel,
                        text: item.dvrmodel
                    })
                );
                ddl1.append(
                    $("<option>", {
                        value: item.dvrmodel,
                        text: item.dvrmodel
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load DVR Model.");
        }
    });
}

// ======================================================
// LOAD Type
// ======================================================
function loadType() {
    $.ajax({
        url: "/Site/GetListType",
        type: "GET",
        success: function (response) {
            var ddl = $("#type");
            ddl.empty();
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.code,
                        text: item.name
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load Type.");
        }
    });
}

// ======================================================
// LOAD isNumberKey
// ======================================================
function isNumberKey(evt) {
    var charCode = (evt.which) ? evt.which : event.keyCode
    if (charCode > 31 && (charCode < 48 || charCode > 57))
        return false;
    return true;
}

// ======================================================
// Check Branch Code is Unique
// ======================================================
function CheckBranchCodeIsUnique() {
    $.ajax({
        url: "/Site/CheckBranchCodeIsUnique",
        type: "GET",
        data: {
            BranchCode: $("#txtBranchCode").val(),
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
// Check Dvr IP Is Unique
// ======================================================
function CheckDvrIPIsUnique() {
    $.ajax({
        url: "/Site/CheckDvrIPIsUnique",
        type: "GET",
        data: {
            DvrIP: $("#txtDVRIP").val()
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
            PanelIP: $("#txtPanelIP").val()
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
// Check DVR IP PORT Is Unique
// ======================================================
function CheckDVRIP_PORT_IsUnique() {

    $("#txtDVRIPchild").val(), $("#txtDVRPortchild").val();
    $.ajax({
        url: "/Site/CheckDVRIP_PORT_IsUnique",
        type: "GET",
        data: {
            DvrIP: $("#txtDVRIP").val(),
            DvrPort: $("#txtDVRPort").val()
        },
        success: function (response) {
            DvrIPPortCheck = response.Header;
        },
        error: function () {
            alert("Unable to check DVR IP port.");
        }
    });
}

function CheckDVRIP_PORT_IsUnique(DvrIP, DvrPort) {
    $.ajax({
        url: "/Site/CheckDVRIP_PORT_IsUnique",
        type: "GET",
        data: {
            DvrIP: DvrIP,
            DvrPort: DvrPort
        },
        success: function (response) {
            DvrIPPortCheck = response.Header;
        },
        error: function () {
            alert("Unable to check DVR IP port.");
        }
    });
}

// ============================================================================================================
//  If client has_panel =0 then skip validation for PanelID, panelport,paneltype, alternate panelip
// ============================================================================================================
function ClientHasPanel() {
    $.ajax({
        url: "/Site/ClientHasPanel",
        type: "GET",
        data: {
            Client_site: $("#ddlClient").val()
        },
        success: function (response) {
            $.each(response, function (i, item) {
                HasPanel = item.HasPanel
                globalHasPanel = HasPanel;
            });
        },
        error: function () {
            alert("Unable to load client panel.");
        }
    });
}

// ============================================================================================================
//  Form Validate
// ============================================================================================================
function validateForm() {
    formValidated = false;
    // Client
    var ddlClient = $("#ddlClient").val();
    if (ddlClient == 0) {
        alert("Select Client");
        $("#ddlClient").focus();
        return false;
    }
    // Check whether client has panel
    ClientHasPanel();
    // Status
    var undermain = $("#cmbStatus").val();
    if (undermain == "Select") {
        alert("Please select status");
        $("#cmbStatus").focus();
        return false;
    }
    // Site Name
    var site = $("#txtSiteName").val();
    if (site == "") {
        alert("Enter Site Name");
        $("#txtSiteName").focus();
        return false;
    }
    // Branch Code
    var BranchCode = $("#BranchCode").val();
    if (BranchCode != "") {
        if (BranchCheck == 1) {
            alert("BranchCode exists for this Client Name.");
            $("#BranchCode").focus();
            return false;
        }
    }
    // Address
    var address = $("#txtAddress").val();
    if (address == "") {
        alert("Enter address");
        $("#txtAddress").focus();
        return false;
    }
    // State
    var ddlstate = $("#state").val();
    if (ddlstate == 0) {
        alert("Please select State");
        $("#txtAddress").focus();
        return false;
    }
    // DVR Model
    var ddldvrmodel = $("#dVRModel").val();
    if (ddldvrmodel == "") {
        alert("Select DVRModel");
        $("#dVRModel").focus();
        return false;
    }
    // DVR IP
    var dvrip = $("#txtDVRIP").val();
    var dvripCheck = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(dvrip);
    if (dvrip == "") {
        alert("Please Enter DVRIP");
        $("#txtDVRIP").focus();
        return false;
    }
    if (!dvripCheck) {
        alert("Enter Correct DVR IP");
        $("#txtDVRIP").focus();
        return false;
    }
    // DVR Port
    var DvrPort = $("#txtDVRPort").val();
    if (DvrPort == "") {
        alert("Enter DvrPort");
        $("#txtDVRPort").focus();
        return false;
    }
    // DVR IP + Port uniqueness
    if (dvrPortResponse == 1) {
        alert("DVR IP , DVR PORT already exists.");
        $("#txtDVRIP").focus();
        return false;
    }
    // Number of cameras
    var ddldvr = $("#dVRChannels").val();
    if (ddldvr == 0) {
        alert("Select No Of Camera");
        $("#dVRChannels").focus();
        return false;
    }
    // Username
    var username = $("#txtDVRUserName").val();
    if ($.trim(username) == "") {
        alert("Enter User Name");
        $("#txtDVRUserName").focus();
        return false;
    }
    // Password
    var password = $("#txtPassword").val();
    if ($.trim(password) == "") {
        alert("Enter password");
        $("#txtPassword").focus();
        return false;
    }
    // Number of cameras / DVR Channels
    var ddldvr = $("#dVRChannels").val();
    if (ddldvr == null || ddldvr == "" || ddldvr == "0") {
        alert("Select No Of Camera");
        $("#dVRChannels").focus();
        return false;
    }
    ddldvr = parseInt(ddldvr, 10);
    // Panel validation
    if (globalHasPanel != 0) {
        // Panel ID
        var PanelID = $("#txtPanelID").val();
        if ($.trim(PanelID) == "") {
            alert("Enter Panel ID");
            $("#txtPanelID").focus();
            return false;
        }
        // Panel IP
        var panelip = $("#txtPanelIP").val();
        if ($.trim(panelip) == "") {
            alert("Enter Panel IP");
            $("#txtPanelIP").focus();
            return false;
        }
        var panelIdCheck = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(panelip);
        if (!panelIdCheck) {
            alert("Enter Correct PanelIP");
            $("#txtPanelIP").focus();
            return false;
        }
        // Panel IP uniqueness
        if (PanelIPCheck == 1) {
            alert("Panel IP already exists.");
            $("#txtPanelIP").focus();
            return false;
        }
    }
    // Alternate DVR IP
    var altdvr = $("#txtAlternateDVRIP").val();
    var altdvrCheck = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(altdvr);
    if (!altdvrCheck && $.trim(altdvr) != "") {
        alert("You have entered an invalid Alternate DVR IP address!");
        $("#txtAlternateDVRIP").focus();
        return false;
    }
    // Alternate Panel IP
    if (globalHasPanel != 0) {
        var altpanel = $("#txtAlternatePanelIP").val();
        var altpanelCheck = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(altpanel);
        if (!altpanelCheck && $.trim(altpanel) != "") {
            alert("You have entered an invalid Alternate Panel IP address!");
            $("#txtAlternatePanelIP").focus();
            return false;
        }
    }
    // Door Camera
    var DoorCamera1 = $("#txtDoorFacing").val();
    if ($.trim(DoorCamera1) == "") {
        alert("Enter DoorCamera1");
        $("#txtDoorFacing").focus();
        return false;
    }
    // Active Channels
    var Activechannels = $("#txtActiveChannel").val();
    if ($.trim(Activechannels) == "") {
        alert("Enter Activechannels");
        $("#txtActiveChannel").focus();
        return false;
    }
    Activechannels = parseInt(Activechannels, 10);
    if (isNaN(Activechannels) || Activechannels <= 0) {
        alert("Enter valid Activechannels");
        $("#txtActiveChannel").focus();
        return false;
    }
    if (Activechannels > ddldvr) {
        alert("Activechannels should be less or equal to DVR channels");
        $("#txtActiveChannel").focus();
        return false;
    }
    // Email validation
    var emailList = $("#txtEmail").val();
    var emails = emailList.replace(/\s/g, "").split(",");
    var regex = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    if ($.trim(emailList) != "") {
        for (var i = 0; i < emails.length; i++) {
            if (emails[i] == "" || !regex.test(emails[i])) {
                alert("Enter valid Emails!");
                $("#txtEmail").focus();
                return false;
            }
        }
    }
    // Panel specific validation
    if (globalHasPanel != 0) {
        // Panel Type
        var cmbPanelType = $("#panelType").val();
        if (cmbPanelType == 0 || cmbPanelType == "") {
            alert("Please select Panel Type");
            $("#panelType").focus();
            return false;
        }
        // Panel Port
        var PanelPort = $("#txtPanelPort").val();
        if ($.trim(PanelPort) == "") {
            alert("Enter PanelPort");
            $("#txtPanelPort").focus();
            return false;
        }
        // Type
        var cmbPanelTypeATMBRANCH = $("#type").val();
        if (cmbPanelTypeATMBRANCH == 0 || cmbPanelTypeATMBRANCH == "") {
            alert("Please select Type");
            $("#type").focus();
            return false;
        }
        // Alarm Template
        var alarmTemplate = $("#AlarmTemplate").val();
        if (alarmTemplate == 0 || alarmTemplate == "") {
            alert("Enter Alarm Template");
            $("#AlarmTemplate").focus();
            return false;
        }
    }
    // Camera selection
    var NoOfCheckedCamera = GetNoOfCheckedCamera();
    if (NoOfCheckedCamera == 0) {
        alert("Please select Camera");
        return false;
    }
    // Digital channels
    if (globalHasPanel == 0) {
        if (($("#txtDigitalChannel").val() == 0 || $("#txtDigitalChannel").val() == "") && $("#dVRModel").find("option:selected").text() == "Hikvision") {
            // Optional validation
        }
    }
    formValidated = true;
    return true;
}

function GetNoOfCheckedCamera() {
    var selected = [];
    $("#cameraGrid .camera-item.selected").each(function () {
        selected.push($(this).data("id"));
    });
    $("#txtActiveChannel").val(selected.length);
    return selected.length;
}

/* =====================================================
   CAMERA CLICK
===================================================== */
cameraItems.forEach(function (item) {
    item.addEventListener("click", function () {
        const cameraId = Number(this.dataset.id);
        toggleCamera(cameraId);
    });
});

/* =====================================================
   TOGGLE CAMERA
===================================================== */
function toggleCamera(cameraId) {
    if (selectedCameras.has(cameraId)) {
        selectedCameras.delete(cameraId);
    } else {
        selectedCameras.add(cameraId);
    }
    updateUI();
}

/* =====================================================
   UPDATE UI
===================================================== */
function updateUI() {
    // Get DVR channel count
    var dvrChannels = parseInt($("#dVRChannels").val()) || 0;
    cameraItems.forEach(function (item) {
        var cameraId = Number(item.dataset.id);
        var checkbox = item.querySelector(".camera-checkbox");
        var statusDot = item.querySelector(".status-dot");
        var statusText = item.querySelector(".camera-status span:last-child");
        // ============================================
        // ENABLED CHANNELS
        // ============================================
        if (cameraId <= dvrChannels) {
            checkbox.disabled = false;
            // Selected
            if (selectedCameras.has(cameraId)) {
                checkbox.checked = true;
                item.classList.add("selected");
                statusDot.classList.remove("status-offline");
                statusDot.classList.add("status-online");
                statusText.classList.remove("status-offline-text");
                statusText.classList.add("status-online-text");
                statusText.textContent = "Online";
            } else {            // Not selected
                checkbox.checked = false;
                item.classList.remove("selected");
                statusDot.classList.remove("status-online");
                statusDot.classList.add("status-offline");
                statusText.classList.remove("status-online-text");
                statusText.classList.add("status-offline-text");
                statusText.textContent = "Offline";
            }
        }
        // ============================================
        // DISABLED CHANNELS
        // ============================================
        else {
            checkbox.disabled = true;
            checkbox.checked = false;
            selectedCameras.delete(cameraId);
            item.classList.remove("selected");
            statusDot.classList.remove("status-online");
            statusDot.classList.add("status-offline");
            statusText.classList.remove("status-online-text");
            statusText.classList.add("status-offline-text");
            statusText.textContent = "Offline";
        }
    });
}

/* =====================================================
   CLEAR ALL
===================================================== */
clearAllBtn.addEventListener("click", function () {
    selectedCameras.clear();
    updateUI();
});

// ======================================================
// DVR Channels
// ======================================================
$("#dVRChannels").change(function () {
    var channelCount = parseInt($(this).val()) || 0;
    // Clear previous selection
    selectedCameras.clear();
    // Select channels 1 to selected count
    for (var i = 1; i <= channelCount; i++) {
        selectedCameras.add(i);
    }
    // Refresh UI
    updateUI();
});

// ======================================================
// Toggle Password
// ======================================================
$("#togglePassword").click(function () {
    var password = $("#txtPassword");
    if (password.attr("type") === "password") {
        password.attr("type", "text");
        $(this).find("i").removeClass("bi-eye").addClass("bi-eye-slash");
    } else {
        password.attr("type", "password");
        $(this).find("i").removeClass("bi-eye-slash").addClass("bi-eye");
    }
});

$("#togglePasswordChild").click(function () {
    var password = $("#txtPasswordchild");
    if (password.attr("type") === "password") {
        password.attr("type", "text");
        $(this).find("i").removeClass("bi-eye").addClass("bi-eye-slash");
    } else {
        password.attr("type", "password");
        $(this).find("i").removeClass("bi-eye-slash").addClass("bi-eye");
    }
});

// ======================================================
//  Add DVR Details
// ======================================================
$("#addBtn").click(function () {
    // DVR Name
    if ($("#txtDVRNamechild").val() == "") {
        alert("Enter DVR Name");
        $("#txtDVRNamechild").focus();
        return false;
    }
    // DVR Model
    if ($("#dVRModelchild").val() == "") {
        alert("Enter DVR Model");
        $("#dVRModelchild").focus();
        return false;
    }
    // DVR IP
    if ($("#txtDVRIPchild").val() == "") {
        alert("Enter DVR IP");
        $("#txtDVRIPchild").focus();
        return false;
    }
    var dvrip = $("#txtDVRIPchild").val();
    var dvripCheck = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(dvrip);
    if (dvripCheck == false) {
        alert("Enter Correct DVR IP");
        $("#txtDVRIPchild").focus();
        return false;
    }
    // DVR Port
    if ($("#txtDVRPortchild").val() == "") {
        alert("Enter DVR Port");
        $("#txtDVRPortchild").focus();
        return false;
    }
    // DVR User Name  
    if ($("#txtDVRUserNamechild").val() == "") {
        alert("Enter DVR User Name");
        $("#txtDVRUserNamechild").focus();
        return false;
    }
    // Password
    if ($("#txtPasswordchild").val() == "") {
        alert("Enter Password");
        $("#txtPasswordchild").focus();
        return false;
    }
    // DVR Channels
    if ($("#dVRChannelschild").val() == "") {
        alert("Enter DVR Channels");
        $("#dVRChannelschild").focus();
        return false;
    }
    if ($("#txtLiveCamerachild").val() == "0" || $("#txtLiveCamerachild").val() == "") {
        alert("Please Enter Live Cameras");
        $("#txtLiveCamerachild").focus();
        return false;
    }
    CheckDVRIP_PORT_IsUnique($("#txtDVRIPchild").val(), $("#txtDVRPortchild").val());
    UniqueDVRDataAll();
    if (DvrIPPortCheck == 1) {
        alert("DVR IP , DVR PORT already exists.");
        $("#txtDVRIPchild").focus();
        return false;
    }
    var dvrName = $("#txtDVRNamechild").val().trim();
    var dvrModel = $("#dVRModelchild").val();
    var dvrModelText = $("#dVRModelchild option:selected").text().trim();
    var dvrIP = $("#txtDVRIPchild").val().trim();
    var dvrPort = $("#txtDVRPortchild").val().trim();
    var dvrUser = $("#txtDVRUserNamechild").val().trim();
    var dvrPassword = $("#txtPasswordchild").val();
    var dvrChannels = $("#dVRChannelschild").val();
    var alternateDVRIP = $("#txtAlternateDVRIPchild").val().trim();
    var digitalChannel = $("#txtDigitalChannelchild").val().trim();
    var liveCamera = $("#txtLiveCamerachild").val().trim();
    // Store object in array
    var dvr = {
        dvrName: dvrName,
        dvrModel: dvrModel,
        dvrModelText: dvrModelText,
        dvrIP: dvrIP,
        dvrPort: dvrPort,
        dvrUser: dvrUser,
        dvrPassword: dvrPassword,
        dvrChannels: dvrChannels,
        alternateDVRIP: alternateDVRIP,
        digitalChannel: digitalChannel,
        liveCamera: liveCamera
    };
    // Add to array
    dvrList.push(dvr);
    // Refresh table
    renderDVRTable();
    // Clear form
    clearDVRForm();
});

// ======================================================
//  Add DVR Details
// ======================================================
$("#subaddBtn").click(function () {

    // Prevent multiple clicks
    if (isDVRAdding) {
        return false;
    }
    isDVRAdding = true;
    // DVR Name
    if ($("#txtDVRName").val() == "") {
        alert("Enter DVR Name");
        $("#txtDVRName").focus();
        return false;
    }
    // DVR Model
    if ($("#dVRModel").val() == "") {
        alert("Enter DVR Model");
        $("#dVRModel").focus();
        return false;
    }
    // DVR IP
    if ($("#txtDVRIP").val() == "") {
        alert("Enter DVR IP");
        $("#txtDVRIP").focus();
        return false;
    }
    var dvrip = $("#txtDVRIP").val();
    var dvripCheck = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(dvrip);
    if (dvripCheck == false) {
        alert("Enter Correct DVR IP");
        $("#txtDVRIP").focus();
        return false;
    }
    // DVR Port
    if ($("#txtDVRPort").val() == "") {
        alert("Enter DVR Port");
        $("#txtDVRPort").focus();
        return false;
    }
    // DVR User Name  
    if ($("#txtDVRUserName").val() == "") {
        alert("Enter DVR User Name");
        $("#txtDVRUserName").focus();
        return false;
    }
    // Password
    if ($("#txtPassword").val() == "") {
        alert("Enter Password");
        $("#txtPassword").focus();
        return false;
    }
    // DVR Channels
    if ($("#dVRChannels").val() == "") {
        alert("Enter DVR Channels");
        $("#dVRChannels").focus();
        return false;
    }
    if ($("#txtLiveCamera").val() == "0" || $("#txtLiveCamera").val() == "") {
        alert("Please Enter Live Cameras");
        $("#txtLiveCamera").focus();
        return false;
    }
    CheckDVRIP_PORT_IsUnique($("#txtDVRIP").val(), $("#txtDVRPort").val());
    UniqueDVRDataAll();
    if (DvrIPPortCheck == 1) {
        alert("DVR IP , DVR PORT already exists.");
        $("#txtDVRIP").focus();
        return false;
    }

    var dvrName = $("#txtDVRName").val();
    var dvrModel = $("#dVRModel").val();
    var dvrModelText = $("#dVRModel option:selected").text().trim();
    var dvrIP = $("#txtDVRIP").val().trim();
    var dvrPort = $("#txtDVRPort").val()?.trim();
    var dvrUser = $("#txtDVRUserName")?.val().trim();
    var dvrPassword = $("#txtPassword").val();
    var dvrChannels = $("#dVRChannels").val();
    var alternateDVRIP = $("#txtAlternateDVRIP")?.val().trim();
    var digitalChannel = $("#txtDigitalChannel")?.val().trim();
    // Store object in array
    var dvr = {
        dvrName: dvrName,
        dvrModel: dvrModel,
        dvrModelText: dvrModelText,
        dvrIP: dvrIP,
        dvrPort: dvrPort,
        dvrUser: dvrUser,
        dvrPassword: dvrPassword,
        dvrChannels: dvrChannels,
        alternateDVRIP: alternateDVRIP,
        digitalChannel: digitalChannel
    };
    // Add to array
    dvrList.push(dvr);
    // Refresh table
    renderDVRTable();
    // Clear form
    clearDVRForm();
    // Allow next click after successful completion
    if (dvrList.length > 1) {
        isDVRAdding = false;
    }
});
// ======================================================
//  Render Table
// ======================================================
function renderDVRTable() {
    $("#dvrTableBody").empty();
    $.each(dvrList, function (index, dvr) {
        $("#dvrTableBody").append(`
            <tr data-index="${index}">
                <td>
                    <button type="button" class="btn btn-sm btn-primary editDVR">
                        <i class="bi bi-pencil"></i>
                    </button>
                </td>
                <td>
                    <button type="button" class="btn btn-sm btn-danger deleteDVR">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
<td>${dvr.dvrName ?? ''}</td>
<td>${dvr.dvrModelText ?? ''}</td>
<td>${dvr.dvrIP ?? ''}</td>
<td>${dvr.dvrPort ?? ''}</td>
<td>${dvr.dvrUser ?? ''}</td>
<td>${dvr.dvrPassword ? '*****' : ''}</td>
<td>${dvr.dvrChannels ?? ''}</td>
<td>${dvr.alternateDVRIP ?? ''}</td>
<td>${dvr.digitalChannel ?? ''}</td>
<td>${dvr.liveCamera ?? ''}</td>
            </tr>`);
    });
}

// ======================================================
//  Edit DVR Details
// ======================================================
$(document).on("click", ".editDVR", function () {
    var row = $(this).closest("tr");
    editDVRIndex = row.data("index");
    var index = row.data("index");
    var dvr = dvrList[index];
    $("#txtDVRNamechild").val(dvr.dvrName || dvr.dvrname || "");
    $("#dVRModelchild").val(dvr.dvrModel || dvr.dvrmodel || "");
    $("#txtDVRIPchild").val(dvr.dvrIP || dvr.dvrip || "");
    $("#txtDVRPortchild").val(dvr.dvrPort || dvr.dvrport || "");
    $("#txtDVRUserNamechild").val(dvr.dvrUser || dvr.username || "");
    $("#txtPasswordchild").val(dvr.dvrPassword || dvr.password || "");
    $("#dVRChannelschild").val(dvr.dvrChannels || dvr.noofcamera || "");
    $("#txtAlternateDVRIPchild").val(dvr.alternateDVRIP || dvr.alternatedvrip || "");
    $("#txtDigitalChannelchild").val(dvr.digitalChannel || dvr.digitalch || "");
    $("#txtLiveCamerachild").val(dvr.liveCamera || dvr.selectedcameras || "");
    // Hide Add
    $("#addBtn").hide();
    // Show Update
    $("#updateBtn").show();
});

// ======================================================
//  Update DVR Details
// ======================================================
$("#updateBtn").click(function () {
    // DVR Name
    if ($("#txtDVRNamechild").val() == "") {
        alert("Enter DVR Name");
        $("#txtDVRNamechild").focus();
        return false;
    }
    // DVR Model
    if ($("#dVRModelchild").val() == "") {
        alert("Enter DVR Model");
        $("#dVRModelchild").focus();
        return false;
    }
    // DVR IP
    if ($("#txtDVRIPchild").val() == "") {
        alert("Enter DVR IP");
        $("#txtDVRIPchild").val();
        return false;
    }
    var dvrip = $("#txtDVRIPchild").val();
    var dvripCheck = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(dvrip);
    if (dvripCheck == false) {
        alert("Enter Correct DVR IP");
        $("#txtDVRIPchild").focus();
        return false;
    }
    // DVR Port
    if ($("#txtDVRPortchild").val() == "") {
        alert("Enter DVR Port");
        $("#txtDVRPortchild").focus();
        return false;
    }
    // DVR User Name  
    if ($("#txtDVRUserNamechild").val() == "") {
        alert("Enter DVR User Name");
        $("#txtDVRUserNamechild").focus();
        return false;
    }
    // Password
    if ($("#txtPasswordchild").val() == "") {
        alert("Enter Password");
        $("#txtPasswordchild").focus();
        return false;
    }
    // DVR Channels
    if ($("#dVRChannelschild").val() == "") {
        alert("Enter DVR Channels");
        $("#dVRChannelschild").focus();
        return false;
    }
    if ($("#txtLiveCamerachild").val() == "0" || $("#txtLiveCamerachild").val() == "") {
        alert("Please Enter Live Cameras");
        $("#txtLiveCamerachild").focus();
        return false;
    }
    CheckDVRIP_PORT_IsUnique($("#txtDVRIPchild").val(), $("#txtDVRPortchild").val());
    if (DvrIPPortCheck == 1) {
        alert("DVR IP , DVR PORT already exists.");
        $("#txtDVRIPchild").focus();
        return false;
    }
    // Create updated object
    var dvr = {
        dvrName: $("#txtDVRNamechild").val().trim(),
        dvrModel: $("#dVRModelchild").val(),
        dvrModelText: $("#dVRModelchild option:selected").text().trim(),
        dvrIP: $("#txtDVRIPchild").val().trim(),
        dvrPort: $("#txtDVRPortchild").val().trim(),
        dvrUser: $("#txtDVRUserNamechild").val().trim(),
        dvrPassword: $("#txtPasswordchild").val(),
        dvrChannels: $("#dVRChannelschild").val(),
        alternateDVRIP: $("#txtAlternateDVRIPchild").val().trim(),
        digitalChannel: $("#txtDigitalChannelchild").val().trim(),
        liveCamera: $("#txtLiveCamerachild").val().trim()
    };
    // Update array
    dvrList[editDVRIndex] = dvr;
    // Refresh table
    renderDVRTable();
    // Clear form
    clearDVRForm();
    // Reset edit index
    editDVRIndex = -1;
    // Hide Update
    $("#updateBtn").hide();
    // Show Add
    $("#addBtn").show();
});

// ======================================================
//  Delete DVR Details
// ======================================================
$(document).on("click", ".deleteDVR", function () {
    var row = $(this).closest("tr");
    var index = Number(row.data("index"));
    // First row cannot be deleted
    if (index === 0) {
        alert("You cannot delete this entry. You can only edit this entry.");
        return;
    }
    // Delete other rows
    dvrList.splice(index, 1);
    // Re-render table
    renderDVRTable();
});

// ======================================================
//  Clear DVR Details
// ======================================================
function clearDVRForm() {
    $("#txtDVRNamechild").val("");
    $("#dVRModelchild").val("");
    $("#txtDVRIPchild").val("");
    $("#txtDVRPortchild").val("");
    $("#txtDVRUserNamechild").val("");
    $("#txtPasswordchild").val("");
    $("#dVRChannelschild").val("");    // Default value
    $("#txtAlternateDVRIPchild").val("");
    $("#txtDigitalChannelchild").val("");
    $("#txtLiveCamerachild").val("");
}

var val = "";
//dropodown DVRMODEL SELECTED WISE DVRPORT********
$('#dVRModel').change(function () {
    var selectedText = $(this).find("option:selected").text();
    var selectedvalue = $(this).val();
    var $port = selectedvalue;
    $("#txtDVRPort").val($port);
    if (selectedText == 'Hikvision') {
        $("#txtDigitalChannel").val(2);
        $("#txtDigitalChannel").attr("disabled", false);
    } else {
        $("#txtDigitalChannel").val(0);
        $("#txtDigitalChannel").attr("disabled", true);
    }
    GetActiveChAndDigitalCh();
});

// ******* DVR WISE LIVE CAMERA CHECKED ******* //

var strval;
var count;
$('#dVRChannels').change(function () {
    var val = $(this).val();
    for (var i = 1; i <= 32; i++) {
        $('#' + i + '').prop('checked', false);
        $('#' + i + '').prop('disabled', true);
    }
    var selectedcamera = [];
    for (var i = 1; i <= val; i++) {
        $('#' + i + '').prop('checked', true);
        $('#' + i + '').prop('disabled', false);
        count;
        selectedcamera.push(i);
    }
    strval = selectedcamera.join(',');
});

$('#ddlClient').change(function () {
    ClientHasPanel();
    if (globalHasPanel == 0) {
        $("#panelip").val($("#txtDVRIP").val());
        $("#txtPanelID").val("");
        $("#txtPanelPort").val(5000);
        $("#panelType").val(0)
        $("#txtAlternatePanelIP").val("");
        $("#panelip").attr("disabled", true);
        $("#txtPanelID").attr("disabled", true);
        $("#txtPanelPort").attr("disabled", true);
        $("#panelType").attr("disabled", true);
        $("#txtAlternatePanelIP").attr("disabled", true);
        $("#txtPanelManufacturerID").attr("disabled", true);
        $("#txtPanelManufacturer").attr("disabled", true);
        $("#txtPanelCurrentVersion").attr("disabled", true);
        $("#type").attr("disabled", true);
        $("#AlarmTemplate").attr("disabled", true);
        $("#cmbTypeATMBRANCH").val(0);
        $("#AlarmTemplate").val(0);
    } else {
        $("#panelip").attr("disabled", false);
        $("#txtPanelID").attr("disabled", false);
        $("#txtPanelPort").attr("disabled", false);
        $("#panelType").attr("disabled", false);
        $("#altpanel").attr("disabled", false);
        $("#txtPanelManufacturerID").attr("disabled", false);
        $("#txtPanelManufacturer").attr("disabled", false);
        $("#txtPanelCurrentVersion").attr("disabled", false);
        $("#type").attr("disabled", false);
        $("#AlarmTemplate").attr("disabled", false);
    }
});

function GetActiveChAndDigitalCh() {
    var selected = new Array();
    $("input[name=checkbox]:checked").each(function () {
        selected.push(this.value);
    });
    var a = parseInt($('#txtDigitalChannel').val())
    var b = parseInt(selected.length);
    $('#txtActiveChannel').val(a + b);
}

function Save() {
    // =====================================================
    // VALIDATE FORM
    // =====================================================
    validateForm();
    if (formValidated != true) {
        return false;
    }
    // =====================================================
    // SELECTED CHECKBOXES
    // =====================================================
    var selected = [];
    $("input[name=checkbox]:checked").each(function () {
        selected.push(this.value);
    });
    // =====================================================
    // SELECTED CAMERAS
    // =====================================================
    var selectedCameras = [];
    $("#cameraGrid .camera-item").each(function () {
        if ($(this).hasClass("selected")) {
            selectedCameras.push($(this).data("id"));
        }
    });
    var selectedCameraValue = selectedCameras.join(",");
    // =====================================================
    // MAIN PANEL OBJECT
    // =====================================================
    var obj1 = {
        clientside: $("#ddlClient").val(),
        clientid: $("#ddlClient").val(),
        undermaintaince: $("#cmbStatus").val(),
        sitename: $("#txtSiteName").val(),
        BranchCode: $("#txtBranchCode").val(),
        address: $("#txtAddress").val(),
        ddlstate: $("#state option:selected").text(),
        stateid: $("#state").val(),
        Zone: $("#txtZone").val(),
        city: $("#txtCity").val(),
        twowaynumber: $("#txtBranchTWNo").val(),
        ContactName: $("#txtContactPerson").val(),
        ContactNo: $("#txtContactNo").val(),
        LatitudeNo: $("#txtLatitude").val(),
        LongitudeNo: $("#txtLongitude").val(),
        username: $("#txtDVRUserName").val(),
        password: $("#txtPassword").val(),
        PanelID: $("#txtPanelID").val(),
        panelip: $("#txtPanelIP").val(),
        ddldvrmodel: $("#dVRModel option:selected").text(),
        DvrIP: $("#txtDVRIP").val(),
        DvrPort: $("#txtDVRPort").val(),
        ddldvr: $("#dVRChannels").val(),
        DoorCamera1: $("#txtDoorFacing").val(),
        Activechannels: $("#txtActiveChannel").val(),
        altdvr: $("#txtAlternateDVRIP").val(),
        altpanel: $("#txtAlternatePanelIP").val(),
        PoliceNo: $("#txtPoliceNo").val(),
        FireBrigadeNo: $("#txtFireNo").val(),
        AmbulanceNo: $("#txtAmbulanceNo").val(),
        EmailID: $("#txtEmail").val(),
        selectedcamera: strval,
        sitenamelocation: $("#txtSiteName").val(),
        twowaynumber2: $("#txtATMTWNo").val(),
        str: selectedCameraValue,
        ProjectName: $("#txtProjectName").val(),
        ClientCircle: $("#txtClientCircle").val(),
        Pincode: $("#txtPincode").val(),
        PanelPort: $("#txtPanelPort").val(),
        PanelManufacturerID: $("#txtPanelManufacturerID").val(),
        PanelManufacturer: $("#txtPanelManufacturer").val(),
        PanelCurrentVersion: $("#txtPanelCurrentVersion").val(),
        SiteID: $("#txtSiteID").val(),
        MDNNumber: $("#txtMDNNumber").val(),
        CRACompany: $("#txtCRACompany").val(),
        MSPCompany: $("#txtMSPCompany").val(),
        HKCompany: $("#txtHKCompany").val(),
        ATM1ID: $("#txtATM1ID").val(),
        ATM2ID: $("#txtATM2ID").val(),
        ATM3ID: $("#txtRouterName").val(),
        ATM4ID: $("#txtRouterSerialNumber").val(),
        ATM5ID: $("#txtATM5ID").val(),
        InstallationVendor: $("#txtInstallationVendor").val(),
        // =================================================
        // PROJECT PERSON DETAILS
        // =================================================
        ProjectCoordinator: $("#txtProjectCoordinator").val(),
        ProjectLead: $("#txtProjectLead").val(),
        ProjectManager: $("#txtProjectManager").val(),
        ViselTerritoryName: $("#txtDVRSerialNumber").val(),
        TerritoryManagerName: $("#txtRouterConnectionNumber").val(),
        Antenna: $("#txtRouterSIMName").val(),
        Subscription: $("#txtRouterSIMICCIDNumber").val(),
        PanelType: $("#panelType").val(),
        PanelModel: $("#panelType").val(),
        TypeATMBRANCH: $("#type").val(),
        AlarmTemplate: $("#AlarmTemplate").val(),
        DigitalCh: $("#txtDigitalChannel").val(),
        Remark: $("#txtRemark").val(),
        SiteID2: $("#txtSiteID2").val(),
        ServiceEngineerID: $("#ServiceEngineer option:selected").val()
    };

    // =====================================================
    // DEBUG PROJECT VALUES
    // =====================================================
    console.log("ProjectCoordinator:", obj1.ProjectCoordinator);
    console.log("ProjectLead:", obj1.ProjectLead);
    console.log("ProjectManager:", obj1.ProjectManager);

    // =====================================================
    // PANEL WITHOUT PANEL
    // =====================================================
    if (globalHasPanel == 0) {
        obj1.PanelPort = 5000;
        obj1.PanelType = 0;
        obj1.PanelID = "";
        obj1.panelip = $("#txtDVRIP").val();
        obj1.altpanel = "";
    }

    // =====================================================
    // CUSTOMER LIVE DATE
    // =====================================================
    var customerLiveDate = $("#txtCustomerLiveDate").val().trim();
    if (!customerLiveDate) {
        obj1.CustomerLiveDate = "1900-01-01";
    } else if (customerLiveDate.includes("/")) {
        // dd/MM/yyyy
        var parts = customerLiveDate.split("/");
        if (parts.length === 3) {
            obj1.CustomerLiveDate = parts[2] + "-" + parts[1].padStart(2, "0") + "-" + parts[0].padStart(2, "0");
        } else {
            obj1.CustomerLiveDate = "1900-01-01";
        }
    } else if (customerLiveDate.includes("-")) {
        // yyyy-MM-dd
        var parts = customerLiveDate.split("-");
        if (parts.length === 3) {
            obj1.CustomerLiveDate = parts[0] + "-" + parts[1].padStart(2, "0") + "-" + parts[2].padStart(2, "0");
        } else {
            obj1.CustomerLiveDate = "1900-01-01";
        }
    } else {
        obj1.CustomerLiveDate = "1900-01-01";
    }

    // =====================================================
    // CREATE DVR ARRAY
    // =====================================================
    var ListPanelDetail = [];
    if (editUserCode != null) {
        $.each(dvrList, function (index, dvr) {
    
            var PanelDetail = {
                SrNo: dvr.srno,
                PanelSrNo: dvr.panelsrno,
                DVR_IP: dvr.dvrip || dvr.dvrIP,
                DVR_Port: dvr.dvrport || dvr.dvrPort,
                UserName: dvr.username || dvr.dvrUser,
                Password: dvr.password || dvr.dvrPassword,
                DVR_Model: dvr.dvrmodel || dvr.dvrModel,
                DVR_Name: dvr.dvrname || dvr.dvrName,
                NoOfCamera: parseInt(dvr.noofcamera) || 0 || parseInt(dvr.dvrChannels),
                Alternate_DVRIP: dvr.alternatedvrip || dvr.alternateDVRIP,
                Digital_CH: parseInt(dvr.digitalch) || 0 || parseInt(dvr.digitalChannel),
                Live_Cameras: dvr.livecameras || dvr.liveCamera,
                Selected_Cameras: dvr.selectedcameras
            };

            // =================================================
            // GENERATE SELECTED CAMERAS
            // =================================================
            var strSelectedCam = "";
            for (var i = 1; i <= PanelDetail.NoOfCamera; i++) {
                strSelectedCam += i + ",";
            }
            if (strSelectedCam.length > 0) {
                strSelectedCam = strSelectedCam.substring(0, strSelectedCam.length - 1);
            }
            PanelDetail.Selected_Cameras = strSelectedCam;

            // =================================================
            // ADD DVR
            // =================================================
            ListPanelDetail.push(PanelDetail);
        });
    } else {
        $.each(dvrList, function (index, dvr) {
            var PanelDetail = {
                SrNo: 0,
                PanelSrNo: 0,
                DVR_IP: dvr.dvrIP,
                DVR_Port: dvr.dvrPort,
                UserName: dvr.dvrUser,
                Password: dvr.dvrPassword,
                DVR_Model: dvr.dvrModelText,
                DVR_Name: dvr.dvrName,
                NoOfCamera: parseInt(dvr.dvrChannels) || 0,
                Alternate_DVRIP: dvr.alternateDVRIP,
                Digital_CH: parseInt(dvr.digitalChannel) || 0,
                Live_Cameras: dvr.liveCamera,
                Selected_Cameras: selectedCameraValue
            };

            // =================================================
            // GENERATE SELECTED CAMERAS
            // =================================================
            var strSelectedCam = "";
            for (var i = 1; i <= PanelDetail.NoOfCamera; i++) {
                strSelectedCam += i + ",";
            }
            if (strSelectedCam.length > 0) {
                strSelectedCam = strSelectedCam.substring(0, strSelectedCam.length - 1);
            }
            PanelDetail.Selected_Cameras = strSelectedCam;

            // =================================================
            // ADD DVR
            // =================================================
            ListPanelDetail.push(PanelDetail);
        });
    }

    // =====================================================
    // CHECK DVR ARRAY
    // =====================================================
    if (ListPanelDetail.length === 0) {
        alert("Please enter atleast one DVR detail.");
        return false;
    }

    // =====================================================
    // UNIQUE CHECK
    // =====================================================
    var UniqueInTable = UniqueDVRDataAll();
    if (UniqueInTable === false) {
        return false;
    }

    var UniqueInTableChild = UniqueDVRDataCheckDB();
    if (UniqueInTableChild === false) {
        return false;
    }

    // =====================================================
    // API URL
    // =====================================================
    var apiString;
    if (editUserCode != null) {
        obj1.id = Number(editUserCode);
        apiString = "/Site/UpdatePanel";
    } else {
        apiString = "/Site/InsertPanel";
    }

    // =====================================================
    // FINAL JSON
    // =====================================================
    var postData = {
        Panels: obj1,
        DVRDetails: ListPanelDetail
    };

    // =====================================================
    // DEBUG FINAL JSON
    // =====================================================
    console.log("FINAL POST DATA:");
    console.log(JSON.stringify(postData, null, 2));

    // =====================================================
    // AJAX
    // =====================================================
    $.ajax({
        type: "POST",
        url: apiString,
        contentType: "application/json; charset=utf-8",
        dataType: "json",
        data: JSON.stringify(postData),
        success: function (response) {
            if (response.success) {
                alert(response.message);
                window.location.href = "/Site/Site?t=" + new Date().getTime();
            } else {
                alert(response.message);
            }
        },
        error: function (xhr, status, error) {
            console.error(xhr.responseText);
            alert("Error while saving panel.\n" + xhr.responseText);
            alert("Error while saving panel.\n" + xhr.responseText);
        }
    });
    return false;
}

function formatDateAs_YYYY_MM_DD(date) {
    var year = date.getFullYear();
    var month = String(date.getMonth() + 1).padStart(2, "0");
    var day = String(date.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
}

//state wise statcode select
$("#state").on("change", function () {
    var stateId = $(this).val();
    $("#stateCode").val(stateId);
});

function UniqueDVRDataAll() {
    for (var i = 0; i < dvrList.length; i++) {
        for (var j = i + 1; j < dvrList.length; j++) {
            var ip1 = (dvrList[i].dvrIP || "").trim();
            var port1 = (dvrList[i].dvrPort || "").trim();
            var ip2 = (dvrList[j].dvrIP || "").trim();
            var port2 = (dvrList[j].dvrPort || "").trim();
            if (ip1 === ip2 && port1 === port2) {
                alert("Already DVR IP and DVR Port exists.\n\n" + "IP: " + ip1 + "\nPort: " + port1);
                return false;
            }
        }
    }
    return true;
}

function UniqueDVRDataCheckDB() {
    for (var i = 0; i < dvrList.length; i++) {
        var ip = dvrList[i].dvrIP ?? dvrList[i].dvrip ?? "";;
        var port = dvrList[i].dvrPort ?? dvrList[i].dvrport ?? "";
        DvrIPPortCheck = 0;
        CheckDVRIP_PORT_IsUnique(ip, port);
        if (DvrIPPortCheck == 1) {
            alert("DVR IP , DVR PORT already exists in DB.\n\n" + "IP : " + ip + "\nPort : " + port);
            $("#txtDVRIPchild").focus();
            return false;
        }
    }
    return true;
}

// Save Edit Button Click
$("#saveBtn").click(function () {
    Save();
});

// Cancel button click
$("#cancelBtn").click(function () {
    window.location.href = "/Site/Site?t=" + new Date().getTime();
});

// =====================================================
//                   Update Site
// =====================================================
// ======================================================
// Check DVR IP PORT Is Unique
// ======================================================
function CheckBranchCodeIsUniqueEdit() {
    $.ajax({
        url: "/Site/CheckBranchCodeIsUniqueEdit",
        type: "GET",
        data: {
            BranchCode: $("#txtBranchCode").val(),
            ClientValue: $("#ddlClient").val(),
            id: editUserCode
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
// Check Panel IP Is Unique
// ======================================================
function CheckPanelIPIsUniqueEdit() {
    $.ajax({
        url: "/Site/CheckPanelIPIsUniqueEdit",
        type: "GET",
        data: {
            PanelIP: $("#txtPanelIP").val(),
            id: editUserCode
        },
        success: function (response) {
            PanelIPCheck = response.Header;
        },
        error: function () {
            alert("Unable to check Panel IP.");
        }
    });
}

function getloadforupdate() {
    $.ajax({
        url: "/Site/getloadforupdate",
        type: "GET",
        data: {
            id: editUserCode
        },
        success: function (response) {
            dvrList = response.dvrDetails;
            var siteData = response.siteDetails[0];
            $("#ddlClient").val(siteData.clientid);
            $("#cmbStatus").val(siteData.undermaintainance);
            $("#txtBranchCode").val(siteData.branchcode);
            $("#txtSiteName").val(siteData.sitename);
            $("#txtBranchTWNo").val(siteData.twowaynumber);
            $("#state").val(siteData.stateid);
            $("#stateCode").val(siteData.stateid);
            $("#txtCity").val(siteData.city);
            $("#txtAddress").val(siteData.address);
            $("#txtZone").val(siteData.zone);
            $("#txtLatitude").val(siteData.latitude);
            $("#txtLongitude").val(siteData.longitude);
            $("#txtEmail").val(siteData.emailid);
            $("#txtContactPerson").val(siteData.contactname);
            $("#txtContactNo").val(siteData.contactnumber);
            $("#txtAmbulanceNo").val(siteData.ambulanceno);
            $("#txtPoliceNo").val(siteData.policeno);
            $("#txtFireNo").val(siteData.firebrigadeno);
            $("#ServiceEngineer").val(siteData.serviceengineerid);
            $("#txtCustomerLiveDate").val(siteData.customerlivedate);
            $("#txtATMTWNo").val(siteData.twowaynumbeR2);
            $("#txtATM1ID").val(siteData.atM1ID);
            $("#txtATM2ID").val(siteData.atM2ID);
            $("#txtATM5ID").val(siteData.atM5ID);
            $("#txtMDNNumber").val(siteData.mdnnumber);
            $("#txtCRACompany").val(siteData.namcracomapnye);
            $("#txtHKCompany").val(siteData.hkcompany);
            $("#txtMSPCompany").val(siteData.mspcompany);
            $("#txtInstallationVendor").val(siteData.installationvendor);
            $("#txtRouterName").val(siteData.atM3ID);
            $("#txtRouterSerialNumber").val(siteData.atM4ID);
            $("#txtRouterConnectionNumber").val(siteData.territorymanagername);
            $("#txtRouterSIMName").val(siteData.antenna);
            $("#txtRouterSIMICCIDNumber").val(siteData.subscription);
            $("#txtSiteID").val(siteData.siteid);
            $("#txtSiteID2").val(siteData.siteiD2);
            $("#type").val(siteData.typeatmbranch);
            $("#AlarmTemplate").val(siteData.alarmtemplate);
            $("#txtPincode").val(siteData.pincode);
            $("#txtRemark").val(siteData.remark);
            $("#dVRModel").val(siteData.dvrmodel);
            $("#dVRChannels").val(siteData.noofcamera);
            $("#txtDVRIP").val(siteData.dvrip);
            $("#txtDVRPort").val(siteData.dvrport);
            $("#txtDVRUserName").val(siteData.dvruser);
            $("#txtPassword").val(siteData.dvrpass);
            $("#txtAlternateDVRIP").val(siteData.alternatedvrip);
            $("#txtDVRSerialNumber").val(siteData.viselterritoryname);
            $("#txtDigitalChannel").val(siteData.digitalcH1);
            $("#txtPanelID").val(siteData.panelid);
            $("#txtPanelIP").val(siteData.panelip);
            $("#txtAlternatePanelIP").val(siteData.alternatepanelip);
            $("#txtPanelPort").val(siteData.panelport);
            $("#panelType").val(siteData.paneltype);
            $("#txtPanelManufacturer").val(siteData.panelmanufacturer);
            $("#txtPanelManufacturerID").val(siteData.panelmanufacturerid);
            $("#txtPanelModel").val(siteData.panelmodel);
            $("#txtPanelCurrentVersion").val(siteData.panelcurrentversion);
            $("#txtDoorFacing").val(siteData.doorfacingcamera);
            $("#txtActiveChannel").val(siteData.activecameras);
            $("#txtClientCircle").val(siteData.clientcircle);
            $("#txtProjectName").val(siteData.projectname);
            $("#txtProjectLead").val(siteData.projectlead);
            $("#txtProjectManager").val(siteData.projectmanager);
            $("#txtProjectCoordinator").val(siteData.projectcoordinator);
            applyLiveCameras(siteData.livecameras);
            var tbody = $('#dvrTableBody');
            tbody.empty();
            if (!dvrList || dvrList.length === 0) {
                tbody.append(`
                    <tr>
                        <td colspan="12" class="text-center">
                            No DVR data found
                        </td>
                    </tr>
                `);
                return;
            }
            $.each(dvrList, function (index, dvr) {
                var row = `
                    <tr data-index="${index}">                                 
                        <td>
                            <button type="button" class="btn btn-sm btn-primary editDVR">
                                <i class="bi bi-pencil"></i>
                            </button>
                        </td>
                        <td>
                            <button type="button" class="btn btn-sm btn-danger deleteDVR">
                                <i class="bi bi-trash"></i>
                            </button>
                        </td>
                        <td>${dvr.dvrname || ''}</td>
                        <td>${dvr.dvrmodel || ''}</td>
                        <td>${dvr.dvrip || ''}</td>
                        <td>${dvr.dvrport || ''}</td>
                        <td>${dvr.username || ''}</td>
                        <td>${dvr.password ? '*****' : ''}</td>
                        <td>${dvr.noofcamera || ''}</td>
                        <td>${dvr.alternatedvrip || ''}</td>
                        <td>${dvr.digitalch || ''}</td>
                        <td>${dvr.livecameras || ''}</td>
                    </tr>`;
                tbody.append(row);
            });
        },
        error: function () {
            alert("Unable to check Panel IP.");
        }
    });
}

// =====================================================
// SELECT LIVE CAMERAS
// LiveCameras example: "1,2,3,4"
// =====================================================
function applyLiveCameras(LiveCameras) {
    // Convert "1,2,3,4" -> [1, 2, 3, 4]
    var liveCameraIds = [];
    if (typeof LiveCameras === "string") {
        liveCameraIds = LiveCameras.split(",").map(function (id) {
            return Number(id.trim());
        }).filter(function (id) {
            return !isNaN(id);
        });
    } else if (Array.isArray(LiveCameras)) {
        liveCameraIds = LiveCameras.map(Number).filter(function (id) {
            return !isNaN(id);
        });
    }
    // Clear current selections
    selectedCameras.clear();
    cameraItems.forEach(function (item) {
        var cameraId = Number(item.dataset.id);
        var checkbox = item.querySelector(".camera-checkbox");
        var statusDot = item.querySelector(".status-dot");
        var statusText = item.querySelector(".camera-status span:last-child");
        // Check whether this camera is in LiveCameras
        var isLive = liveCameraIds.includes(cameraId);
        // =================================================
        // LIVE CAMERA
        // =================================================
        if (isLive) {
            // Enable checkbox
            checkbox.disabled = false;
            // Check checkbox
            checkbox.checked = true;
            // Add to selected cameras
            selectedCameras.add(cameraId);
            // Selected style
            item.classList.add("selected");
            // Online status
            statusDot.classList.remove("status-offline");
            statusDot.classList.add("status-online");
            statusText.classList.remove("status-offline-text");
            statusText.classList.add("status-online-text");
            statusText.textContent = "Online";
        }
        // =================================================
        // NOT LIVE CAMERA
        // =================================================
        else {
            // Disable checkbox
            checkbox.disabled = true;
            // Uncheck checkbox
            checkbox.checked = false;
            // Remove from selected cameras
            selectedCameras.delete(cameraId);
            // Remove selected style
            item.classList.remove("selected");
            // Offline status
            statusDot.classList.remove("status-online");
            statusDot.classList.add("status-offline");
            statusText.classList.remove("status-online-text");
            statusText.classList.add("status-offline-text");
            statusText.textContent = "Offline";
        }
    });
}

// ********* DVRModel SELECTED WISE DVRPORT ********* //

$('#dVRModel').change(function () {
    var selectedText = $(this).find("option:selected").text();
    var selectedvalue = $(this).val();
    var $port = selectedvalue;
    $("#txtDVRPort").val($port);
    if (selectedText == 'Hikvision') {
        $("#txtDigitalChannel").val(2);
        $("#txtDigitalChannel").attr("disabled", false);
    } else {
        $("#txtDigitalChannel").val(0);
        $("#txtDigitalChannel").attr("disabled", true);
    }
    GetActiveChAndDigitalCh();
});

$('#dVRChannelschild').change(function () {
    var strSelectedCam = "";
    for (var i = 1; i <= $('#dVRChannelschild').val(); i++) {
        strSelectedCam = strSelectedCam + i + ",";
    }
    $("#txtLiveCamerachild").val(strSelectedCam.substring(0, strSelectedCam.length - 1));
});
$('#txtDigitalChannel').blur(function () {
    GetActiveChAndDigitalCh();
});
$('#txtDigitalChannel').change(function () {
    var val = $(this).val();
    $('#txtActiveChannel').val(val);
    GetActiveChAndDigitalCh();
});