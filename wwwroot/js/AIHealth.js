let siteNetworktPieChart = null;

$(document).ready(function () {
    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

});

$("#clientDropdown").change(function () {

    sessionStorage.setItem("selectedClient", $(this).val());
    loadSiteOnOfflineTable();

});

function loadDVRHealthDashboard() {

    $.ajax({
        url: '/DVRHealth/GetDVRHealthCountData',
        type: 'GET',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            clientCode: $("#clientDropdown").val()
        },
        success: function (res) {

            $("#totalSites").text(res.totalSites);
            $("#dvrOnline").text(res.dvrOnline);
            $("#dvrOffline").text(res.dvrOffline);
            $("#cameraOnline").text(res.cameraOnline);
            $("#cameraOffline").text(res.cameraOffline);
            $("#hddFail").text(res.hddFail);
            $("#dvrTimeNoSYNC").text(res.dvrTimeNotSYNC);
        }
    });
}









