let table;
let ClientName;

$(document).ready(function () {
    debugger
    let savedClient = sessionStorage.getItem("selectedClient");
    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }
    var currentMonth = new Date().getMonth() + 1
    $("#monthDropdown").val(currentMonth);
    LoadSiteNetworkStatusReport(); ("#clientDropdown").change(function () {
        sessionStorage.setItem("selectedClient", $(this).val());
        LoadSiteNetworkStatusReport();
    });

    $("#monthDropdown").change(function () {
        LoadSiteNetworkStatusReport();
    });

    $("#yearDropdown").change(function () {
        LoadSiteNetworkStatusReport();
    });

    $("#showBtn").click(function () {
        LoadSiteNetworkStatusReport();
    });

    function LoadSiteNetworkStatusReport() {
        let table = $('#SiteNetworkStatusTable').DataTable();
        $.ajax({
            url: '/SiteNetworkStatus/GetLoadSiteNetworkStatusReportData?t=' + new Date().getTime(),
            type: 'GET',
            cache: false,
            data: {
                clientCode: $("#clientDropdown").val(),
                month: $("#monthDropdown").val(),
                year: $("#yearDropdown").val()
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
                    item.panel_Id,
                    item.atM1Id,
                    item.toT_ONLINE,
                    item.toT_OFFLINE,
                    item.total_Scans,
                    item.onlinE_PERC,
                    item.offlinE_PERC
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
        // Excel Formula Injection Protection
        function sanitizeExcelValue(value) {
            if (value === null || value === undefined) {
                return "";
            }
            const str = String(value);
            const trimmed = str.trimStart();
            if (trimmed.startsWith("=") || trimmed.startsWith("+") || trimmed.startsWith("-") || trimmed.startsWith("@")) {
                return "'" + str;
            }
            return str;
        }
        // Show loading state
        btn.prop("disabled", true);
        btn.html(`<span class="spinner-border spinner-border-sm me-1"></span> Downloading...`);
        setTimeout(() => {
            const excelData = tableData.map(item => ({
                "Site": sanitizeExcelValue(item.siteName),
                "PanelID": sanitizeExcelValue(item.panel_Id),
                "ATM ID": sanitizeExcelValue(item.atM1Id),
                "Total Online": sanitizeExcelValue(item.toT_ONLINE),
                "Total Offline": sanitizeExcelValue(item.toT_OFFLINE),
                "Total Scan": sanitizeExcelValue(item.total_Scans),
                "Online %": sanitizeExcelValue(item.onlinE_PERC),
                "Offline %": sanitizeExcelValue(item.offlinE_PERC)
            }));
            const worksheet = XLSX.utils.json_to_sheet(excelData);
            // Force all worksheet cells to string type
            Object.keys(worksheet).forEach(cell => {
                if (cell.startsWith("!")) {
                    return;
                }
                worksheet[cell].t = "s";
            });
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Site Network Status");
            XLSX.writeFile(workbook, `SiteNetworkStatusData_${new Date().toISOString().split('T')[0]}.xlsx`);
            // Restore button
            btn.prop("disabled", false);
            btn.html(originalHtml);
        }, 300);
    });
});