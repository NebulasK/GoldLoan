let table;
let ClientName;

$(document).ready(function ()
{
    let today = new Date().toISOString().split('T')[0];
    let savedClient = sessionStorage.getItem("selectedClient");
    //selectedTabValue = document.querySelector(".ticket-tab.active").value;

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    $("#fromDate").val(today);
    $("#toDate").val(today);

    table = $('#DVRHealthTable').DataTable({
        pageLength: 10,
        lengthChange: true,
        lengthMenu: [10, 25, 50, 100],
        searching: true,
        paging: true,
        ordering: true,
        language: { search: "" },
        initComplete: function () {
            let input = $('.dataTables_filter input');
            input.attr('placeholder', 'Search...');
        }
    });


    LoadDVRHealthReport();

});

$("#clientDropdown").change(function () {

    sessionStorage.setItem("selectedClient", $(this).val());
});

$("#showBtn").click(function () {

    var fromDate = new Date($("#fromDate").val());
    var toDate = new Date($("#toDate").val());

    if (fromDate > toDate) {
        alert("From Date is bigger than To Date!");
        return false;
    }

    LoadDVRHealthReport();

});


function LoadDVRHealthReport()
{

    console.log($("#clientDropdown").val());

    $.ajax({
        url: '/DVRHealthReport/GetLoadDVRHealthReportData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,

        data:{

            clientSite: $("#clientDropdown").val(),
            startDate: $("#fromDate").val(),
            endDate: $("#toDate").val()


        },

        headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        },

        beforeSend: function ()
        {

            $("#pageLoader").css("display", "flex");
            table.clear().draw();
            table.search('').draw();
        },

        success: function (response) {

            tableData = response;

            console.log(response);

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            let rows = response.map(item => [
                item.pdfName,
                `<a href="/Reports/${item.pdfName}" download="${item.pdfName}">
                    Download
                </a>`
            ]);

            table.clear();
            table.rows.add(rows);
            table.draw(false);
        },

        error: function () {
            alert("Error loading PDF data");
        },

        complete: function () {
            $("#pageLoader").hide();
        }
    });
}
