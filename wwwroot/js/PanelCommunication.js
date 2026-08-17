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

    LoadSiteInfo();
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

           // console.log("Response:", response);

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

