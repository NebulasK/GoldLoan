let table;
let ClientName;

$(document).ready(function () {
    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    editUserCode = sessionStorage.getItem("EditUserCode");
    loadSiteName();
    loadAlarm();
});

// Save Edit Button Click
$("#saveBtn").click(function () {
    InsertAlertCreation();
});

$("#clientDropdown").on("change", function () {
    loadSiteName();
    loadAlarm();
});

// New Button
$("#AlertCreationAddBtn").click(function () {
    sessionStorage.removeItem("EditUserCode");
    window.location.href = "/AlertCreation/AlertCreationAddEdit?t=" + new Date().getTime();
});

// Edit Button
function Update(srNo) {
    sessionStorage.setItem("EditUserCode", srNo);
    window.location.href = "/AlertCreation/AlertCreationAddEdit?id=" + srNo;
}

// ======================================================
// LOAD Site Name
// ======================================================
function loadSiteName() {
    let clientCode = $("#clientDropdown").val();

    $.ajax({
        url: "/AlertCreation/GetListSiteName",
        type: "GET",
        data: {
            clientCode: clientCode
        },
        success: function (response) {
            var ddl = $("#siteDropdown");
            // Clear existing options
            ddl.empty();
            // Always add default option
            ddl.append(
                $("<option>", {
                    value: "",
                    text: "Select Site"
                })
            );
            // Check null / empty response
            if (!response || response.length === 0) {
                return;
            }
            // Bind site names
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.dvrname,
                        text: item.dvrname
                    })
                );
            });
        },
        error: function () {
            var ddl = $("#siteDropdown");
            ddl.empty();
            ddl.append(
                $("<option>", {
                    value: "0",
                    text: "Select Site"
                })
            );
            alert("Unable to load site name.");
        }
    });
}

// ======================================================
// LOAD Alarm
// ======================================================
function loadAlarm() {
    let clientCode = $("#clientDropdown").val();

    $.ajax({
        url: "/AlertCreation/GetListAlarm",
        type: "GET",
        data: {
            clientCode: clientCode
        },
        success: function (response) {
            var ddl = $("#alarmDropdown");
            // Clear existing options
            ddl.empty();
            // Always add default option
            ddl.append(
                $("<option>", {
                    value: "",
                    text: "Select Alarm"
                })
            );

            // Check null / empty response
            if (!response || response.length === 0) {
                return;
            }

            // Bind site names
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.alarmname,
                        text: item.alarmname
                    })
                );
            });
        },
        error: function () {
            var ddl = $("#alarmDropdown");
            ddl.empty();
            ddl.append(
                $("<option>", {
                    value: "0",
                    text: "Select Alarm"
                })
            );
            alert("Unable to load Alarm.");
        }
    });
}

function pad(value) {
    return value.toString().padStart(2, '0');
}

function padMs(value) {
    return value.toString().padStart(3, '0');
}

// Save And Update
function InsertAlertCreation() {
    var NewDate = new Date();
    editUserCode = sessionStorage.getItem("EditUserCode");

    $.ajax({
        url: '/AlertCreation/InsertAlertCreation',
        type: 'POST',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            Client_site: $("#clientDropdown").val(),
            LOCATION: $("#siteDropdown").val(),
            ALARM_STATUS: $("#alarmStatusDropdown").val(),
            ALERT_TYPE: $("#alarmDropdown").val(),
            STARTDATETIME: $("#txtAlartDate").val(),
            TICKET_ID: NewDate.getFullYear().toString().slice(2) + // last 2 digits of year
                pad(NewDate.getMonth() + 1) +
                pad(NewDate.getDate()) +
                pad(NewDate.getHours()) +
                pad(NewDate.getMinutes()) +
                pad(NewDate.getSeconds()) +
                padMs(NewDate.getMilliseconds()) + // milliseconds added
                "1051" // hardcoded
        },
        success: function (res) {

            if (res.success) {
                alert(res.message);
                window.location.href = "/AlertCreation/AlertCreation?t=" + new Date().getTime();
            } else {
                alert(res.message);
            }
        },
        error: function () {
            alert("Something went wrong.");
            $("#txtComment").focus();
        }
    });
}