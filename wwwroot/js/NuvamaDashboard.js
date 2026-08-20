let siteNetworktPieChart = null;

$(document).ready(function () {

    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    //$("#clientDropdown").val("NUVAMA");
});

$("#clientDropdown").change(function () {

    sessionStorage.setItem("selectedClient", $(this).val());
    loadDVRHealthDashboard();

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

$("#dvrOnlineMoreInfo").click(function (e) {

    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "1");

    window.location.href = "/Dashboard/DVRMoreInfo?t=" + new Date().getTime();

});

$("#dvrOfflineMoreInfo").click(function (e) {

    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "0");

    window.location.href = "/Dashboard/DVRMoreInfo?t=" + new Date().getTime();

});


$("#cameraOnlineMoreInfo").click(function (e) {
    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "1");

    window.location.href = "/DVRHealth/CameraMoreInfo?t=" + new Date().getTime();

});


$("#cameraOfflineMoreInfo").click(function (e) {
    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "0");

    window.location.href = "/DVRHealth/CameraMoreInfo?t=" + new Date().getTime();

});

$("#HDDFailMoreInfo").click(function (e) {
    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());

    window.location.href = "/DVRHealth/HDDFailMoreInfo?t=" + new Date().getTime();

});



$("#DVRTimeNotSYNCMoreInfo").click(function (e) {
    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());

    window.location.href = "/DVRHealth/DVRTimeNotSYNCMoreInfo?t=" + new Date().getTime();

});








