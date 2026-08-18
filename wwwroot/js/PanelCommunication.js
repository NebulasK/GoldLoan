
let SensorAlarmGLOB = "";
let PanelStatusGLOB = "";
let SensorOprationReq = false;

$(document).ready(function () {

    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    LoadATMList();
    LoadSiteList();
    LoadPanelList();

});

$("#clientDropdown").change(function () {

    sessionStorage.setItem("selectedClient", $(this).val());
    LoadATMList();
    LoadSiteList();
    LoadPanelList();

});

$("#showBtn").click(function () {

    LoadPanelInfo();


    setTimeout(function () {
        ARMDISARMStatusSite();
    }, 1000); // 1 second delay
});


$("#ATMDropDown").change(function () {
    var srno = $(this).val();

    if (srno === "Select") {
        $("#siteDropDown").val("Select").trigger("change.select2");
        $("#PanelDropDown").val("Select").trigger("change.select2");

    } else {

        $("#siteDropDown") .val(srno).trigger("change.select2");
        $("#PanelDropDown").val(srno) .trigger("change.select2");
    }

  
});


$("#siteDropDown").change (function () {
    var srno = $(this).val();
    if (srno === "Select") {

        $("#ATMDropDown") .val("Select") .trigger("change.select2");
        $("#PanelDropDown") .val("Select").trigger("change.select2");
    }
    else
    {
        $("#ATMDropDown").val(srno).trigger("change.select2");
        $("#PanelDropDown") .val(srno).trigger("change.select2");
    }

    
});

function LoadATMList() {

    var clientSite = $("#clientDropdown").val();

    $.ajax({
        url: '/QueryTicket/GetATMList',
        type: 'GET',
        data: {
            clientSite: clientSite
        },
        success: function (response) {

            var ddl = $("#ATMDropDown");
            ddl.empty();

            ddl.append('<option value="0">Select</option>');

            $.each(response, function (i, item) {

                ddl.append(
                    $('<option>', {
                        value: item.srno,
                        text: item.atmid
                    })
                );

            });
        },
        error: function () {
            alert("Unable to load ATM list.");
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


function LoadPanelList() {

    var clientSite = $("#clientDropdown").val();

    $.ajax({
        url: '/PanelCommunication/GetPanelList',
        type: 'GET',
        data: {
            clientSite: clientSite
        },
        success: function (response) {

            var ddl = $("#PanelDropDown");
            ddl.empty();

            ddl.append('<option value="0">Select</option>');

            $.each(response, function (i, item) {

                ddl.append(
                    $('<option>', {
                        value: item.srno,
                        text: item.panelid
                    })
                );

            });
        },
        error: function () {
            alert("Unable to load Panel list.");
        }
    });

}



function LoadPanelInfo() {

    var SRNO = $("#PanelDropDown").val();
    var CLIENTSITE = $("#clientDropdown").val();

    $.ajax({
        url: '/PanelCommunication/GetPanelInfo',
        type: 'GET',
        data: {
            SRNO: SRNO,
            CLIENTSITE: CLIENTSITE
        },
        success: function (response) {

           console.log("Response:", response);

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

        }
    });
}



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




