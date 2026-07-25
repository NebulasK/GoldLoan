let table;
let tableData = [];

$(document).ready(function () {

    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    loadDVRReportCountData();
    

    //table = $('#DVRReportTable').DataTable({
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

    loadDVRReportData();
});


$("#clientDropdown").change(function ()
{

    sessionStorage.setItem("selectedClient", $(this).val());

    loadDVRReportCountData();
    loadDVRReportData();
});


function loadDVRReportCountData() {

    $.ajax({
        url: '/DVRReport/GetDVRReportCountData',
        type: 'GET',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },

        data:
        {
            clientCode: $("#clientDropdown").val()
        },
        success: function (res) {

            $("#totalSites").text(res.totalSites);
            $("#dvrOnline").text(res.dvrOnline);
            $("#dvrOffline").text(res.dvrOffline);
            $("#panelOnline").text(res.panelOnline);
            $("#panelOffline").text(res.panelOffline);
        }
    });
}

function loadDVRReportData()
{
    let table = $('#DVRReportTable').DataTable();
    //console.log($("#clientDropdown").val());
    $.ajax({
        url: '/DVRReport/GetDVRReportData?t=' + new Date().getTime(),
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

        success: function (response)
        {

            tableData = response; // Save for Excel export

            //console.log(response);

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            let rows = response.map(item => [
                item.srNo1,
                item.location,
                item.dvR_Name,
                item.dvrip,
                item.panel_ID,
                item.atM1ID,
                item.dvrStatus1,
                item.panel_Status,
                item.hddStatus1,
                item.last_Login_Sucess,
                item.last_Panel_Success1,
                item.lastUpdate1,
                item.alternate_DVRIP_1,
                item.current_DVRIP,
                item.branch_Code,
                item.stateName,
                item.zone,
                item.atM2ID,
                item.siteId,
                item.siteId2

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

$("#excelBtn").click(function ()
{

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
            "Sr.No": String(item.srNo1 ?? ""),
            "Site Name": String(item.location ?? ""),
            "DVR Name": String(item.dvR_Name ?? ""),
            "DVR IP": String(item.dvrip ?? ""),
            "Panel ID": String(item.panel_ID ?? ""),
            "ATM ID": String(item.atM1ID ?? ""),
            "DVR Status": String(item.dvrStatus1 ?? ""),
            "Panel Status": String(item.panel_Status ?? ""),
            "HDD Status": String(item.hddStatus1 ?? ""),
            "Last DVR Communication": String(item.last_Login_Sucess ?? ""),
            "Last Panel Communication": String(item.lastPanelUpdate ?? ""),
            "Last Scanned": String(item.lastUpdate1 ?? ""),
            "Alternate DVRIP": String(item.alternate_DVRIP_1 ?? ""),
            "Current DVRIP": String(item.current_DVRIP ?? ""),
            "Branch Code": String(item.branch_Code ?? ""),
            "State": String(item.stateName ?? ""),
            "Zone": String(item.zone ?? ""),
            "ATM 2 ID": String(item.atM2ID ?? ""),
            "Site ID": String(item.siteId ?? ""),
            "Site ID2": String(item.siteId2 ?? "")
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
            "DVR Report Data"
        );

        XLSX.writeFile(
            workbook,
            `DVRReportData_${new Date().toISOString().split('T')[0]}.xlsx`
        );

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});

