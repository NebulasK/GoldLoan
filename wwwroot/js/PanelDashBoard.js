let total = 1000;
let used = 730;
let free = total - used;
let storageChart;

$(document).ready(function () {

    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    //table = $('#SensorAlarmStatusDataTable').DataTable({
    //    pageLength: 10,
    //    lengthChange: true,
    //    lengthMenu: [10, 25, 50, 100],
    //    searching: true,
    //    paging: true,
    //    ordering: true,
    //    language: { search: "" },
    //    initComplete: function () {
    //        let input = $('.dataTables_filter input');
    //        input.attr('placeholder', 'Search...');
    //    }
    //});

    LoadATMList();
    LoadSiteList();

    $("#lblArmStatus")
        .text("DISARM")
        .removeClass()
        .addClass("status-badge status-danger");

    $("#lblPanelStatus")
        .text("ACTIVE")
        .removeClass()
        .addClass("status-badge status-success");

    $("#lblDVRStatus")
        .text("DVR Login SuccessFull")
        .removeClass()
        .addClass("status-badge status-success");

    $("#lblUsed").text(used + " GB");
    $("#lblFree").text(free + " GB");
    $("#lblTotal").text(total + " GB");

    LoadStorageChart();

    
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
    if (srno === "All") {
        $("#siteDropDown").val("All").trigger('change.select2');
    }
    else {
        $("#siteDropDown").val(srno).trigger('change.select2');
    }

});

$("#siteDropDown").change(function () {

    var srno = $(this).val();
    if (srno === "All") {
        $("#ATMDropDown").val("All").trigger('change.select2');
    }
    else {
        $("#ATMDropDown").val(srno).trigger('change.select2');
    }

});

$("#showBtn").click(function () {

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
                        value: item.dvR_IP,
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
                        value: item.dvR_IP,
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

function LoadStorageChart() {

    const ctx = document.getElementById("storageChart");

    storageChart = new Chart(ctx, {

        type: "doughnut",

        data: {

            labels: ["Used", "Free"],

            datasets: [{

                data: [750, 250],

                backgroundColor: [

                    "#22c55e",
                    "#3b82f6"

                ],

                borderWidth: 0

            }]

        },

        options: {

            responsive: true,
            maintainAspectRatio: true,

            cutout: "70%",

            plugins: {

                legend: {
                    display: false
                }

            }

        }

    });

}