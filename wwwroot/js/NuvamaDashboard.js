let siteNetworktPieChart = null;

$(document).ready(function () {

    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    loadNuvamaDashboardCount();

    //$("#clientDropdown").val("NUVAMA");
});

$("#clientDropdown").change(function () {

    sessionStorage.setItem("selectedClient", $(this).val());
    loadNuvamaDashboardCount();

});

function loadNuvamaDashboardCount() {

    $.ajax({
        url: '/NuvamaDashboard/GetNuvamaDashboardCount',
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
            $("#totalFireSites").text(res.totalFireSites);
            $("#fireOnline").text(res.fireOnline);
            $("#fireOffline").text(res.fireOffline);
            $("#totalAccessSites").text(res.totalAccessSites);
            $("#accessOnline").text(res.accessOnline);
            $("#accessOffline").text(res.accessOffline);
        }
    });
}

$("#dvrOfflineMoreInfo").click(function (e) {

    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "0");

    window.location.href = "/NuvamaDashboard/NuvamaMoreInfo?t=" + new Date().getTime();

});

$("#dvrOnlineMoreInfo").click(function (e) {

    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "1");

    window.location.href = "/NuvamaDashboard/NuvamaMoreInfo?t=" + new Date().getTime();

});

$("#totalSitesMoreInfo").click(function (e) {
    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "3");
    window.location.href = "/NuvamaDashboard/NuvamaMoreInfo?t=" + new Date().getTime();
});


$("#fireOfflineMoreInfo").click(function (e) {
    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "0");

    window.location.href = "/NuvamaDashboard/FireMoreInfo?t=" + new Date().getTime();

});

$("#fireOnlineMoreInfo").click(function (e) {
    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "1");

    window.location.href = "/NuvamaDashboard/FireMoreInfo?t=" + new Date().getTime();

});

$("#totalFireSitesMoreInfo").click(function (e) {
    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "3");

    window.location.href = "/NuvamaDashboard/FireMoreInfo?t=" + new Date().getTime();
});


$("#accessOfflineMoreInfo").click(function (e) {
    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "0");

    window.location.href = "/NuvamaDashboard/AccessControlMoreInfo?t=" + new Date().getTime();

});

$("#accessOnlineMoreInfo").click(function (e) {
    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "1");

    window.location.href = "/NuvamaDashboard/AccessControlMoreInfo?t=" + new Date().getTime();

});

$("#totalAccessSitesMoreInfo").click(function (e) {
    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "3");

    window.location.href = "/NuvamaDashboard/AccessControlMoreInfo?t=" + new Date().getTime();

});








