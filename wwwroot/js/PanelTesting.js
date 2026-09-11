let total = 1000;
let used = 730;
let free = total - used;
let storageChart = null;
let pingRunning = false;
let SensorAlarmGLOB = "";
let PanelStatusGLOB = "";
let SensorOprationReq = false;

const ZoneStatusConfig = {
    "SMART-I(04)": [{ name: "Disable", color: "gray" }, { name: "Restore(Close) DisArm", color: "orange" }, { name: "Restore(Close) ARM", color: "green" }, { name: "Alarm(Open) DISARM", color: "red" }, { name: "Alarm(Open) ARM", color: "red" }],

    "SMART-I(16)": [{ name: "Disable", color: "gray" }, { name: "Restore(Close) DisArm", color: "orange" }, { name: "Restore(Close) ARM", color: "green" }, { name: "Alarm(Open) DISARM", color: "red" }, { name: "Alarm(Open) ARM", color: "red" }],

    "SMART-I(32)": [{ name: "Disable", color: "gray" }, { name: "Restore(Close) DisArm", color: "orange" }, { name: "Restore(Close) ARM", color: "green" }, { name: "Alarm(Open) DISARM", color: "red" }, { name: "Alarm(Open) ARM", color: "red" }],

    "SMART-I(64)": [{ name: "Disable", color: "gray" }, { name: "Restore(Close) DisArm", color: "orange" }, { name: "Restore(Close) ARM", color: "green" }, { name: "Alarm(Open) DISARM", color: "red" }, { name: "Alarm(Open) ARM", color: "red" }],

    "SEC-GX1616": [{ name: "Close", color: "blue" }, { name: "Open", color: "green" }, { name: "NC", color: "red" }, { name: "Shorted", color: "brown" }, { name: "Ack", color: "lime" }, { name: "Reset", color: "orange" }, { name: "Disable", color: "gray" }, { name: "LongOpen", color: "mediumturquoise" }],

    "SEC-GX4816": [{ name: "Disable", color: "gray" }, { name: "Alert", color: "green" }, { name: "NC", color: "red" }, { name: "Shorted", color: "blue" }, { name: "Normal", color: "lime" }, { name: "Zone Close", color: "orange" }, { name: "Zone Open", color: "brown" }, { name: "Long Open", color: "yellow" }],

    "RASS_SAP_500": [{ name: "Zone Alarm", color: "green" }, { name: "Zone Restoral", color: "orange" }, { name: "Zone Uninstall", color: "red" }, { name: "Zone ByPass", color: "skyblue" }],
};


$(document).ready(function () {

    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    LoadATMList();
    LoadSiteList();

});


$("#togglePassword").click(function () {

    let lbl = $("#lblDVRPassword");

    let pwd = lbl.attr("data-password");

    if ($(this).hasClass("ti-eye")) {

        lbl.text(pwd);

        $(this)
            .removeClass("ti-eye")
            .addClass("ti-eye-off");

    }
    else {

        lbl.text("********");

        $(this)
            .removeClass("ti-eye-off")
            .addClass("ti-eye");

    }

});

$("#clientDropdown").change(function () {

    sessionStorage.setItem("selectedClient", $(this).val());
    LoadATMList();
    LoadSiteList();

});

$("#ATMDropDown").change(function () {

    var srno = $(this).val();
    if (srno === "Select") {
        $("#siteDropDown").val("Select").trigger('change.select2');
    }
    else {
        $("#siteDropDown").val(srno).trigger('change.select2');
    }

    LoadDVRData(srno);

});

$("#siteDropDown").change(function () {

    var srno = $(this).val();
    if (srno === "Select") {
        $("#ATMDropDown").val("Select").trigger('change.select2');
    }
    else {
        $("#ATMDropDown").val(srno).trigger('change.select2');
    }

    LoadDVRData(srno);

});

$("#showBtn").click(function () {

    $("#ZoneOverview").empty();
    $("#txtConsole").empty();

    let consoleBox = document.getElementById("txtConsole");
    consoleBox.innerHTML = "> Waiting for command...";

    LoadSiteInfo();

    setTimeout(function () {
        ARMDISARMStatusSite();
    }, 1000); // 1 second delay

});

$("#refSensorAlarmStatus").click(function () {

    var SensorAlarmData = SensorAlarmGLOB.split('|');

    LoadSensorAlarmTable(SensorAlarmData[0], SensorAlarmData[1], SensorAlarmData[2], SensorAlarmData[3]);
});

$("#refARMStatus").click(function () {

    ARMDISARMStatusSite();
});

$("#refPanelZoneStatus").click(function () {

    var PanelZoneData = PanelStatusGLOB.split('|');

    LoadPanelZoneStatus(PanelZoneData[0], PanelZoneData[1], PanelZoneData[2], PanelZoneData[3]);
});
function LoadATMList() {

    var clientSite = $("#clientDropdown").val();

    $.ajax({
        url: '/PanelTesting/LoadBranchComboAsClientQcPanelDash',
        type: 'GET',
        data: {
            Client_site: Client_site
        },
        success: function (response) {

            var ddl = $("#cmbBranch");
            ddl.empty();

            ddl.append('<option value="0">Select</option>');

            $.each(response, function (i, item) {

                ddl.append(
                    $('<option>', {
                        value: item.srno,
                        text: item.branchcode
                    })
                );

            });
        },
        error: function () {
            alert("Unable to load Branch Code.");
        }
    });

}

function LoadSiteList() {

    var clientSite = $("#clientDropdown").val();

    $.ajax({
        url: '/QueryTicket/GetSiteNameList',
        type: 'GET',
        data: {
            clientSite: clientSite
        },
        success: function (response) {

            var ddl = $("#siteDropDown");
            ddl.empty();

            ddl.append('<option value="0">Select</option>');

            $.each(response, function (i, item) {

                ddl.append(
                    $('<option>', {
                        value: item.srno,
                        text: item.siteName
                    })
                );

            });
        },
        error: function () {
            alert("Unable to load Site list.");
        }
    });
}

function LoadDVRData(SrNo) {

    $.ajax({
        url: '/LiveView/GetDVRList',
        type: 'GET',
        data: {
            SrNo: SrNo
        },
        success: function (response) {

            var ddl = $("#DVRIDDropDown");
            ddl.empty();


            $.each(response, function (i, item) {

                ddl.append(
                    $('<option>', {
                        value: item.pddsrno,
                        text: item.dvrname
                    })
                );

            });
        },
        error: function () {
            alert("Unable to load DVR list.");
        }
    });

}

function LoadSiteInfo() {

    var SRNO = $("#DVRIDDropDown").val();

    $.ajax({
        url: '/PanelDashboard/GetSiteInfo',
        type: 'GET',
        data: {
            PDDSRNO: SRNO
        },
        success: function (response) {

            var SiteData = response[0];

            $("#lblAddress").text(SiteData.address);

            //Panel Data
            $("#lblPanelID").text(SiteData.panelid);
            $("#lblPanelIP").text(SiteData.panelip);
            $("#lblPanelPort").text(SiteData.panelport);
            $("#lblPanelMake").text(SiteData.panelmake);
            $("#lblPanelMacID").text(SiteData.panelmacid);
            $("#lblPanelModel").text(SiteData.panelmodel);
            $("#lblPanelType").text(SiteData.paneltype);
            $("#lblPanelVersion").text(SiteData.panelversion);
            $("#lblCurrentIP").text(SiteData.panelip);
            $("#lblAlternetIP").text(SiteData.panelalternateip);
            var Panelstatus = SiteData.panelstatus;
            $("#lblPanelStatus").text(Panelstatus).removeClass("status-success status-danger");
            if (Panelstatus === "ACTIVE") {
                $("#lblPanelStatus").addClass("status-success");
            } else {
                $("#lblPanelStatus").addClass("status-danger");
            }

            //DVR Data
            var DVRstatus = SiteData.dvrstatus;
            $("#lblDVRStatus").text(DVRstatus).removeClass("status-success status-danger");
            if (DVRstatus === "DVR LOGIN SUCCESSFULL") {
                $("#lblDVRStatus").addClass("status-success");
            } else {
                $("#lblDVRStatus").addClass("status-danger");
            }
            $("#lblDVRIP").text(SiteData.dvrip);
            $("#lblDVRPort").text(SiteData.dvrport);
            $("#lblDVRUser").text(SiteData.dvruser);
            $("#lblDVRPassword").attr("data-password", SiteData.password || "").text("********");
            $("#lblDVRModel").text(SiteData.dvrmodel);

            //Storage Data
            var SData = SiteData.storagedata.split('|');
            $("#lblTOTSpace").text(SData[0]);
            $("#lblUsedSpace").text(SData[2]);
            $("#lblFreeSpace").text(SData[1]);
            var used = parseFloat(SData[2]);
            var free = parseFloat(SData[1]);
            LoadStorageChart(used, free)

            //Sensor Alarm Data and Recording Days Data

            SensorAlarmGLOB = SiteData.paneltype + "|" + SiteData.panelid + "|" + SiteData.dvrip + "|" + SiteData.dvrport;

            LoadSensorAlarmTable(SiteData.paneltype, SiteData.panelid, SiteData.dvrip, SiteData.dvrport);
            LoadRecordingDaysTable(SiteData.dvrip, SiteData.dvrport);

            //Panel Zone Status
            PanelStatusGLOB = SiteData.panelip + "|" + SiteData.panelport + "|" + SiteData.panelid + "|" + SiteData.panelmodel;
            RenderZoneStatusCards(SiteData.panelmodel);

        }
    });
}

function LoadStorageChart(Used, Free) {

    const ctx = document.getElementById("storageChart");
    if (storageChart) {
        storageChart.destroy();
    }


    storageChart = new Chart(ctx, {

        type: "doughnut",

        data: {
            labels: ["Used", "Free"],
            datasets: [{
                data: [Used, Free],
                backgroundColor: ["#22c55e", "#3b82f6"],
                borderWidth: 0
            }]

        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            cutout: "70%",
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function LoadSensorAlarmTable(PanelType, PanelId, DVRIP, DVRPort) {

    let table = $('#SensorAlarmStatusDataTable').DataTable();

    $.ajax({
        url: '/PanelDashboard/GetSensorAlarmStatus?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,

        data: {
            PanelType: PanelType,
            PanelId: PanelId,
            DVRIP: DVRIP,
            DVRPort: DVRPort,
            ClientSite: $("#clientDropdown").val()
        },

        headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        },

        beforeSend: function () {
            $("#SensorAlarmLoader").removeClass("d-none");
            table.clear().draw();
            table.search('').draw();
        },

        success: function (response) {

            tableData = response; // Save for Excel export

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            let rows = response.map(item => [
                item.srno,
                item.alerttype,
                item.remoteviewip
            ]);

            table.clear();
            table.rows.add(rows);
            table.draw(false);
        },
        error: function () {
            console.log("Error While Loading Sensor Alarm Status data");
        },
        complete: function () {
            $("#SensorAlarmLoader").addClass("d-none");
        }
    });
}

function LoadRecordingDaysTable(DVRIP, DVRPort) {

    let table = $('#RecordingDaysDataTable').DataTable();

    $.ajax({
        url: '/PanelDashboard/GetRecordingDays?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,

        data: {
            DVRIP: DVRIP,
            DVRPort: DVRPort,
            ClientSite: $("#clientDropdown").val()
        },

        headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        },

        beforeSend: function () {
            $("#RecordingDaysLoader").removeClass("d-none");
            table.clear().draw();
            table.search('').draw();
        },

        success: function (response) {

            tableData = response;

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            let yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            yesterday.setHours(0, 0, 0, 0);

            let rows = response.map(item => {

                let recordingDate = item.lastrecdate1
                    ? new Date(item.lastrecdate1.split('/').reverse().join('-'))
                    : new Date('1900-01-01');

                let lastRecordingDate = recordingDate < yesterday
                    ? `<span style="color:red;">${item.lastrecdate}</span>`
                    : item.lastrecdate;

                return [
                    item.channelno,
                    item.oldrecdate,
                    lastRecordingDate,
                    item.daysrec
                ];
            });

            table.clear();
            table.rows.add(rows);
            table.draw(false);
        },

        error: function () {
            console.log("Error While Loading Recording Days data");
        },

        complete: function () {
            $("#RecordingDaysLoader").addClass("d-none");
        }
    });
}

//Sensor Remote Button Oprations

//Ping Site Button Operation
function pingSite() {

    let consoleBox = $("#txtConsole");
    let count = 1;

    if (pingRunning) {
        consoleBox.append('<div class="console-error">> Ping Test Already Running...</div>');
        consoleBox.scrollTop(consoleBox[0].scrollHeight);
        return;
    }

    if ($("#lblPanelIP").text() == "") {
        consoleBox.append('<div class="console-error">> Panel IP Is Not Available.</div>');
        return;
    }

    pingRunning = true;

    function executePing() {

        if (count > 5) {

            pingRunning = false;

            consoleBox.append('<div class="console-success">> Ping Test Completed.</div>');
            consoleBox.scrollTop(consoleBox[0].scrollHeight);

            return;
        }

        $.ajax({
            url: '/PanelDashboard/PingSite',
            type: 'POST',
            data: {
                ip: $("#lblPanelIP").text().trim()
            },
            success: function (response) {

                if (response.success) {
                    consoleBox.append('<div class="console-success">> ' + response.message + '</div>');
                }
                else {
                    consoleBox.append('<div class="console-error">> ' + response.message + '</div>');
                }

                consoleBox.scrollTop(consoleBox[0].scrollHeight);

                count++;

                setTimeout(executePing, 1000);
            },
            error: function () {

                consoleBox.append('<div class="console-error">> Ping Request Error.</div>');

                count++;

                setTimeout(executePing, 1000);
            }
        });
    }

    executePing();
}

//ARM Button Operation
function ARMSite() {

    let consoleBox = $("#txtConsole");

    consoleBox.empty();
    consoleBox.html("> Waiting for command...");

    if (SensorOprationReq) {
        consoleBox.append('<div class="console-error">> ARM Request Already Running...</div>');
        consoleBox.scrollTop(consoleBox[0].scrollHeight);
        return;
    }

    if ($("#lblPanelID").text() == "") {
        consoleBox.append('<div class="console-error">> Panel ID Is Not Available.</div>');
        return;
    }

    SensorOprationReq = true;

    $.ajax({
        url: '/PanelDashboard/SiteSensorOprations',
        type: 'POST',
        cache: false,
        data: {
            PanelIP: $("#lblPanelIP").text().trim(),
            PanelPort: $("#lblPanelPort").text().trim(),
            SensorCommand: "ARM",
            PanelID: $("#lblPanelID").text().trim(),
            PanelMacId: $("#lblPanelMacID").text().trim(),
            PanelVersion: $("#lblPanelVersion").text().trim(),
            PanelModel: $("#lblPanelModel").text().trim()
        },
        success: function (response) {

            SensorOprationReq = false;

            if (response.success) {
                consoleBox.append('<div class="console-success">> ' + response.message + '</div>');
            } else {
                consoleBox.append('<div class="console-error">> ' + response.message + '</div>');
            }

            consoleBox.scrollTop(consoleBox[0].scrollHeight);

            ARMDISARMStatusSite();
        },
        error: function () {
            SensorOprationReq = false;
            consoleBox.append('<div class="console-error">> ARM Request Error.</div>');
        }
    });
}

//DISARM Button Operation
function DISARMSite() {

    let consoleBox = $("#txtConsole");

    consoleBox.empty();
    consoleBox.html("> Waiting for command...");

    if (SensorOprationReq) {
        consoleBox.append('<div class="console-error">> DISARM Request Already Running...</div>');
        consoleBox.scrollTop(consoleBox[0].scrollHeight);
        return;
    }

    if ($("#lblPanelID").text() == "") {
        consoleBox.append('<div class="console-error">> Panel ID Is Not Available.</div>');
        return;
    }

    SensorOprationReq = true;

    $.ajax({
        url: '/PanelDashboard/SiteSensorOprations',
        type: 'POST',
        cache: false,
        data: {
            PanelIP: $("#lblPanelIP").text().trim(),
            PanelPort: $("#lblPanelPort").text().trim(),
            SensorCommand: "DISARM",
            PanelID: $("#lblPanelID").text().trim(),
            PanelMacId: $("#lblPanelMacID").text().trim(),
            PanelVersion: $("#lblPanelVersion").text().trim(),
            PanelModel: $("#lblPanelModel").text().trim()
        },
        success: function (response) {

            SensorOprationReq = false;

            if (response.success) {
                consoleBox.append('<div class="console-success">> ' + response.message + '</div>');
            } else {
                consoleBox.append('<div class="console-error">> ' + response.message + '</div>');
            }

            consoleBox.scrollTop(consoleBox[0].scrollHeight);

            ARMDISARMStatusSite();
        },
        error: function () {
            SensorOprationReq = false;
            consoleBox.append('<div class="console-error">> DISARM Request Error.</div>');
        }
    });
}

//Sounder On Button Operation
function SounderOnSite() {

    let consoleBox = $("#txtConsole");

    consoleBox.empty();
    consoleBox.html("> Waiting for command...");

    if (SensorOprationReq) {
        consoleBox.append('<div class="console-error">> Siren On Request Already Running...</div>');
        consoleBox.scrollTop(consoleBox[0].scrollHeight);
        return;
    }

    if ($("#lblPanelID").text() == "") {
        consoleBox.append('<div class="console-error">> Panel ID Is Not Available.</div>');
        return;
    }

    SensorOprationReq = true;

    $.ajax({
        url: '/PanelDashboard/SiteSensorOprations',
        type: 'POST',
        cache: false,
        data: {
            PanelIP: $("#lblPanelIP").text().trim(),
            PanelPort: $("#lblPanelPort").text().trim(),
            SensorCommand: "SOUNDERON",
            PanelID: $("#lblPanelID").text().trim(),
            PanelMacId: $("#lblPanelMacID").text().trim(),
            PanelVersion: $("#lblPanelVersion").text().trim(),
            PanelModel: $("#lblPanelModel").text().trim()
        },
        success: function (response) {

            SensorOprationReq = false;

            if (response.success) {
                consoleBox.append('<div class="console-success">> ' + response.message + '</div>');
            } else {
                consoleBox.append('<div class="console-error">> ' + response.message + '</div>');
            }

            consoleBox.scrollTop(consoleBox[0].scrollHeight);
        },
        error: function () {
            SensorOprationReq = false;
            consoleBox.append('<div class="console-error">> Siren On Request Error.</div>');
        }
    });
}

//Sounder Off Button Operation
function SounderOffSite() {

    let consoleBox = $("#txtConsole");

    consoleBox.empty();
    consoleBox.html("> Waiting for command...");

    if (SensorOprationReq) {
        consoleBox.append('<div class="console-error">> Siren Off Request Already Running...</div>');
        consoleBox.scrollTop(consoleBox[0].scrollHeight);
        return;
    }

    if ($("#lblPanelID").text() == "") {
        consoleBox.append('<div class="console-error">> Panel ID Is Not Available.</div>');
        return;
    }

    SensorOprationReq = true;

    $.ajax({
        url: '/PanelDashboard/SiteSensorOprations',
        type: 'POST',
        cache: false,
        data: {
            PanelIP: $("#lblPanelIP").text().trim(),
            PanelPort: $("#lblPanelPort").text().trim(),
            SensorCommand: "SOUNDEROFF",
            PanelID: $("#lblPanelID").text().trim(),
            PanelMacId: $("#lblPanelMacID").text().trim(),
            PanelVersion: $("#lblPanelVersion").text().trim(),
            PanelModel: $("#lblPanelModel").text().trim()
        },
        success: function (response) {

            SensorOprationReq = false;

            if (response.success) {
                consoleBox.append('<div class="console-success">> ' + response.message + '</div>');
            } else {
                consoleBox.append('<div class="console-error">> ' + response.message + '</div>');
            }

            consoleBox.scrollTop(consoleBox[0].scrollHeight);
        },
        error: function () {
            SensorOprationReq = false;
            consoleBox.append('<div class="console-error">> Siren Off Request Error.</div>');
        }
    });
}

//ARMDISARM Button Operation
function ARMDISARMStatusSite() {

    // Show loader when API call starts
    $("#lblArmStatus")
        .removeClass("status-success status-danger")
        .html('<span class="status-loader"></span>');

    $.ajax({
        url: '/PanelDashboard/SiteSensorOprations',
        type: 'POST',
        cache: false,
        data: {
            PanelIP: $("#lblPanelIP").text().trim(),
            PanelPort: $("#lblPanelPort").text().trim(),
            SensorCommand: "ARMDISARMSTATUS",
            PanelID: $("#lblPanelID").text().trim(),
            PanelMacId: $("#lblPanelMacID").text().trim(),
            PanelVersion: $("#lblPanelVersion").text().trim(),
            PanelModel: $("#lblPanelModel").text().trim()
        },
        success: function (response) {

            // Remove loader and show value
            $("#lblArmStatus").empty();

            if (response.success) {

                $("#lblArmStatus")
                    .text(response.message)
                    .removeClass("status-success status-danger");

                if (response.message === "ARM" || response.message === "PARTIAL ARM") {
                    $("#lblArmStatus").addClass("status-success");
                }
                else {
                    $("#lblArmStatus").addClass("status-danger");
                }

            }
            else {

                $("#lblArmStatus")
                    .text("No Reply")
                    .removeClass("status-success")
                    .addClass("status-danger");
            }

        },
        error: function () {

            $("#lblArmStatus")
                .text("Error")
                .removeClass("status-success")
                .addClass("status-danger");

            console.log("Error While Loading ARM Status data");
        }
    });
}

//Sensor Remote Button Oprations

//Panel Zone Status

function GetZoneColor(panelModel, statusCode) {

    let statuses = ZoneStatusConfig[panelModel] || [];

    let statusName = "";

    switch (statusCode) {

        // SMART
        case "RA":
            statusName = "Restore(Close) ARM";
            break;

        case "RD":
            statusName = "Restore(Close) DisArm";
            break;

        case "AA":
            statusName = "Alarm(Open) ARM";
            break;

        case "AD":
            statusName = "Alarm(Open) DISARM";
            break;

        case "XX":
            statusName = "Disable";
            break;

        // SEC GX1616
        case "CL":
            statusName = "Close";
            break;

        case "OP":
            statusName = "Open";
            break;

        case "NC":
            statusName = "NC";
            break;

        case "SH":
            statusName = "Shorted";
            break;

        case "AK":
            statusName = "Ack";
            break;

        case "RS":
            statusName = "Reset";
            break;

        case "LO":
            statusName = "LongOpen";
            break;

        // SEC GX4816
        // SEC GX4816
        case "1":
            statusName = "Alert";
            break;

        case "2":
            statusName = "NC";
            break;

        case "3":
            statusName = "Shorted";
            break;

        case "0":
            statusName = "Normal";
            break;

        case "8":
            statusName = "Zone Close";
            break;

        case "9":
            statusName = "Zone Open";
            break;

        case "4":
            statusName = "Long Open";
            break;

        case "A":
            statusName = "Disable";
            break;

        // RASS
        case "R":
            statusName = "Zone Restoral";
            break;

        case "A":
            statusName = "Zone Alarm";
            break;

        case "U":
            statusName = "Zone Uninstall";
            break;

        case "B":
            statusName = "Zone ByPass";
            break;

        default:
            return "gray";
    }

    let item = statuses.find(x => x.name === statusName);

    return item ? item.color : "gray";
}
function RenderZoneStatusCards(panelModel) {

    let statuses = ZoneStatusConfig[panelModel] || [];
    let html = "";

    statuses.forEach(function (item) {

        html += `
            <div class="info-card zone-card ${item.color}-1">

                <div class="info-icon ${item.color}-card-1">
                    <i class="ti ti-shield-half-filled"></i>
                </div>

                <div class="zone-title">
                    ${item.name}
                </div>

            </div>`;

    });

    $("#ZoneStatusCards").html(html);

}

function LoadPanelZoneStatus(IP, Port, ID, Model) {

    $.ajax({

        url: "/PanelDashBoard/PanelZoneStatus",
        type: "GET",

        data: {

            PanelIP: IP,
            PanelPort: Port,
            PanelID: ID,
            PanelModel: Model,
            SensorCommand: "STATUS"
        },
        beforeSend: function () {
            $("#ZoneStatusCards").empty();
            $("#ZoneOverview").empty();

            $("#ZoneDashboard").addClass("zone-loading");
            $("#ZoneLoader").addClass("show");
        },
        success: function (response) {

            if (response.success) {

                RenderZoneStatusCards(Model);
                RenderZoneOverview(response.message, Model);
            }
        },
        error: function () {

            $("#ZoneOverview").html("");
        },

        complete: function () {

            $("#ZoneDashboard").removeClass("zone-loading");
            $("#ZoneLoader").removeClass("show");
        }

    });

}

function RenderZoneOverview(zoneString, panelModel) {

    let html = "";

    let zones = [];

    if (panelModel == "RASS_SAP_500" || panelModel == "RASS_SAP_300") {

        zones = zoneString.split("|");

        zones.forEach(function (item) {

            if (item == "") return;

            let zoneNo = item.substring(0, 3);   // 001
            let lastChar = item.slice(-1);       // R,A,U,B

            let color = GetZoneColor(panelModel, lastChar);

            let statusCode = "";

            switch (lastChar) {

                case "R":
                    statusCode = "ZR";
                    break;

                case "A":
                    statusCode = "ZA";
                    break;

                case "U":
                    statusCode = "ZU";
                    break;

                case "B":
                    statusCode = "ZB";
                    break;

                default:
                    statusCode = "";
                    break;
            }

            html += `
            <div class="zone-item">

                <div class="zone-box ${color}-card-1">

                    <div class="zone-number">
                        ${parseInt(zoneNo)}
                    </div>

                    <div class="zone-code">
                        ${statusCode}
                    </div>

                </div>

            </div>`;
        });

    }
    else if (panelModel == "SEC-GX4816") {

        for (let i = 0; i < zoneString.length; i++) {

            // 001, 002, 003 ... 010 ... 048
            let zoneNo = (i + 1).toString().padStart(3, "0");

            let lastChar = zoneString.charAt(i);

            let statusCode = "";

            switch (lastChar) {

                case "2":
                    statusCode = "NC";
                    break;

                case "1":
                    statusCode = "ALERT";
                    break;

                case "3":
                    statusCode = "SHORT";
                    break;

                case "0":
                    statusCode = "NOR";
                    break;

                case "8":
                    statusCode = "ZC";
                    break;

                case "9":
                    statusCode = "ZO";
                    break;

                case "A":
                    statusCode = "XXX";
                    break;

                case "4":
                    statusCode = "LO";
                    break;

                default:
                    statusCode = "";
                    break;
            }

            let color = GetZoneColor(panelModel, lastChar);

            html += `
        <div class="zone-item">

            <div class="zone-box ${color}-card-1">

                <div class="zone-number">
                    ${parseInt(zoneNo)}
                </div>

                <div class="zone-code">
                    ${statusCode}
                </div>

            </div>

        </div>`;
        }
    }
    else {

        zoneString = zoneString.replace("|", "");

        zones = zoneString.split("!");

        zones.forEach(function (item) {

            if (item == "") return;

            let zoneNo = item.substring(0, 2);
            let statusCode = item.substring(2);

            let color = GetZoneColor(panelModel, statusCode);

            html += `
            <div class="zone-item">

                <div class="zone-box ${color}-card-1">

                    <div class="zone-number">
                        ${parseInt(zoneNo)}
                    </div>

                    <div class="zone-code">
                        ${statusCode}
                    </div>

                </div>

            </div>`;
        });

    }

    $("#ZoneOverview").html(html);

}

//Panel Zone Status



