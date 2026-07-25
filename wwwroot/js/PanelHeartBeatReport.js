let table;
let ClientName;
$(document).ready(function () {
    let savedClient = sessionStorage.getItem("selectedClient");
    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }
    LoadPanelHeartBeatReport();
});

$("#clientDropdown").change(function () {
    sessionStorage.setItem("selectedClient", $(this).val());
    LoadPanelHeartBeatReport();
});

function LoadPanelHeartBeatReport() {
    let table = $('#PanelHeartBeatReportTable').DataTable();
    //console.log($("#clientDropdown").val());
    $.ajax({
        url: '/PanelHeartBeatReport/GetLoadPanelHeartBeatReportData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,
        data:
        {
            clientCode: $("#clientDropdown").val()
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
            //console.log(response);
            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            let rows = response.map(item => [
                item.panel_ID,
                item.client_Site,
                item.atM1ID,
                item.dvR_IP,
                item.siteName,
                item.city,
                item.stateName,
                item.strSTATUS,
                item.last_Updated1,
                item.panelType,
                item.currentDate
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
            "Panel Number": String(item.panel_ID ?? ""),
            "Client": String(item.client_Site ?? ""),
            "ATM ID": String(item.atM1ID ?? ""),
            "Site IP": String(item.dvR_IP ?? ""),
            "Site Name": String(item.siteName ?? ""),
            "City": String(item.city ?? ""),
            "State": String(item.stateName ?? ""),
            "Status": String(item.strSTATUS ?? ""),
            "LastOnlineDateTime": String(item.last_Updated1 ?? ""),
            "PanelMake": String(item.panelType ?? ""),
            "DateTime": String(item.currentDate ?? "")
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
            "Panel HeartBeat Report"
        );

        XLSX.writeFile(
            workbook,
            `PanelHeartBeatReportData_${new Date().toISOString().split('T')[0]}.xlsx`
        );

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});