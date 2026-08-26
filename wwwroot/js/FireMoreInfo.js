let table;

var clientName = sessionStorage.getItem("MoreInfoClientName");
var status = sessionStorage.getItem("MoreInfoStatus");


$(document).ready(function () {

    let statusText = status == "3" ? "Total Sites" : (status == "1" ? "Sites Online" : "Sites Offline");

    $("#headerFS").html(status == "3" ? '<i class="bi bi-border-all me-2" style="font-size:25px;"></i> Total Sites': '<i class="bi bi-camera-video-' + (status == "1" ? "fill text-success" : "off-fill text-danger") + ' me-2"></i>' + 'Fire Panel - ' + clientName);

    $("#headerStatus").html(status == "3" ? '' : '<i class="bi bi-building me-2" style="font-size:25px;"></i> ' + statusText);

    loadDVRData();
});



function loadDVRData() {
    let table = $('#FirePanelStatusTable').DataTable();

    $.ajax({
        url: '/NuvamaDashboard/GetFirePanelMoreInfoData?t=' + new Date().getTime(),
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

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            let rows = response.map(item => [
                item.siteName,
                item.panelIP,
                item.branchCode,
                item.lastLogin,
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
            "Panel IP": String(item.panelIP ?? ""),
            "Branch Code": String(item.branchCode ?? ""),
            "Last Communication": String(item.lastLogin ?? ""),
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
            "FirePanel Status Data"
        );

        XLSX.writeFile(
            workbook,
            `FirePanelStatusData_${new Date().toISOString().split('T')[0]}.xlsx`
        );

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});