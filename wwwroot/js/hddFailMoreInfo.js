var clientName = sessionStorage.getItem("MoreInfoClientName");
var status = sessionStorage.getItem("MoreInfoStatus");



$(document).ready(function () {

    table = $('#HDDStatusTable').DataTable({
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
  

    let statusText = status == "2" ? "HDD Fail" : "";



            $("#headerCH").html
        (
            '<i class="bi bi-hdd-fill me-2" style="font-size:25px;color:#ef4444;"></i>' + 'HDD Fail - ' + clientName
        );




    //$("#headerStatus").html(
    //    '<i class="bi bi-building me-2" style="font-size:25px;"></i> ' + statusText
    //);


    $("#headerStatus").html(statusText);



    loadHDDData();

});

function loadHDDData() {

    $.ajax({
        url: '/DVRHealth/GetHDDMoreInfoData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,

        data: {
            Status: status,
            ClientName: clientName
        },

        headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        },

        beforeSend: function () {
            $("#pageLoader").css("display", "flex");

            table.clear().draw();
            table.search('').draw();
        },

        success: function (response) {

            tableData = response; // Save for Excel export

            console.log(response);

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            let rows = response.map(item => [
                item.siteName,
                item.atM1ID,
                item.hddStatus1,
                item.last_Login_Sucess,
                item.lastUpdate
            ]);

            table.clear();
            table.rows.add(rows);
            table.draw(false);
        },

        error: function () {
            alert("Error loading data");
        },

        complete: function () {
            $("#pageLoader").hide();
        }
    });
}

$("#excelBtn").click(function () {

    if (!tableData || tableData.length === 0) {
        alert("No data available.");
        return;
    }

    const btn = $(this);

    // Save original HTML
    const originalHtml = btn.html();

    // Show loading state
    btn.prop("disabled", true);
    btn.html(`
        <span class="spinner-border spinner-border-sm me-1"></span>
        Downloading...
    `);

    setTimeout(() => {

        const excelData = tableData.map(item => ({
            "Site Name": String(item.siteName ?? ""),
            "ATM ID": String(item.atM1ID ?? ""),
            "HDD Status": String(item.hddStatus1 ?? ""),
            "Last Communication": String(item.last_Login_Sucess ?? ""),
            "Last Scanned": String(item.lastUpdate ?? "")
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);

        Object.keys(worksheet).forEach(cell => {

            if (cell.startsWith('!'))
                return;

            worksheet[cell].t = 's';
        });

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "HDD Fail Data"
        );

        XLSX.writeFile(
            workbook,
            `HDDFailData_${new Date().toISOString().split('T')[0]}.xlsx`
        );

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});