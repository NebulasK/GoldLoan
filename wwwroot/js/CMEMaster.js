let table;
let ClientName;

$(document).ready(function () {

    BindClientDropdown()    
    let savedClient = sessionStorage.getItem("selectedClient");
    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }
    LoadReport();
    IPAddressDetails();
    PIRIPAddressDetails();
    SupervisorIPAddressDetails();
});

$("#clientDropdown").change(function () {
    sessionStorage.setItem("selectedClient", $(this).val());
    LoadReport();
    IPAddressDetails();
    PIRIPAddressDetails();
    SupervisorIPAddressDetails();

});

function BindClientDropdown() {

    var ddl = $("#clientDropdown");

    ddl.empty();

    ddl.append($("<option>", {
        value: "All",
        text: "All"
    }));

    $.each(clientList, function (i, item) {

        ddl.append($("<option>", {
            value: item.clientCode,
            text: item.clientName
        }));

    });
}

$("#statusDropdown").change(function () {

    var ddl = $("#clientDropdown");
    var status = $(this).val();

    if (status === "Supervisor") {

        ddl.empty();

        ddl.append($("<option>", {
            value: "All",
            text: "All"
        }));

        ddl.val("All");
        ddl.prop("disabled", true);

    }
    else {

        BindClientDropdown();

        ddl.prop("disabled", false);

        var savedClient = sessionStorage.getItem("selectedClient");

        if (savedClient) {
            ddl.val(savedClient);
        }
    }

    LoadReport();
    IPAddressDetails();
    PIRIPAddressDetails();
    SupervisorIPAddressDetails();

});

// CME IP Details

function LoadReport() {
    let table = $('#CMEIPTable').DataTable();
    let val = $("#statusDropdown").val();
    let status = val == "AD" ? "AD" : val == "PIR" ? "PIR" : "Supervisor";

    $.ajax({
        url: '/CMEMaster/CMEIP',
        type: 'GET',
        data: {
            clientId: $("#clientDropdown").val(),
        },
        success: function (response) {
            tableData = response; // Save for Excel export
            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }
            let rows = response.map(item => [
                item.pcname,
                item.ipaddress,
                status,
                `<input type="checkbox" class="rowCheckbox" value="${item.ipaddress}"}>`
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
            "PC Name": String(item.pcname ?? ""),
            "IP Address": String(item.ipaddress ?? ""),
            "Status": String(item.clientname ?? "")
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
            "CME IP Details"
        );

        XLSX.writeFile(
            workbook,
            `CMEIPDetailsData_${new Date().toISOString().split('T')[0]}.xlsx`
        );

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});

// AD IP
function IPAddressDetails() {
    let table1 = $('#ADIPTable').DataTable();

    $.ajax({
        url: '/CMEMaster/IPAddressDetails',
        type: 'GET',
        data: {
            clientId: $("#clientDropdown").val(),
        },
        success: function (response) {
            tableData1 = response; // Save for Excel export
            if (!response || response.length === 0) {
                table1.clear().draw();
                return;
            }
            let rows = response.map(item => [
                item.clientname,
                item.clientworkstationips
            ]);

            table1.clear();
            table1.rows.add(rows);
            table1.draw(false);
        },

        error: function () {
            alert("Error loading data");
        },

        complete: function () {
            $("#pageLoader").hide();
        }
    });
}

$("#excelBtn1").click(function () {
    debugger
    if (!tableData1 || tableData1.length === 0) {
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
        const excelData = tableData1.map(item => ({
            "Client Name": String(item.clientname ?? ""),
            "IP Address": String(item.clientworkstationips ?? "")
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
            "AD IP"
        );

        XLSX.writeFile(
            workbook,
            `UpdatedADIPData_${new Date().toISOString().split('T')[0]}.xlsx`
        );

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});

// PIR IP
function PIRIPAddressDetails() {
    let table2 = $('#PIRIPTable').DataTable();

    $.ajax({
        url: '/CMEMaster/PIRIPAddressDetails',
        type: 'GET',
        data: {
            clientId: $("#clientDropdown").val(),
        },
        success: function (response) {
            tableData2 = response; // Save for Excel export
            if (!response || response.length === 0) {
                table2.clear().draw();
                return;
            }
            let rows = response.map(item => [
                item.clientname,
                item.clientworkstationips
            ]);

            table2.clear();
            table2.rows.add(rows);
            table2.draw(false);
        },

        error: function () {
            alert("Error loading data");
        },

        complete: function () {
            $("#pageLoader").hide();
        }
    });
}

$("#excelBtn2").click(function () {

    if (!tableData2 || tableData2.length === 0) {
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
        const excelData = tableData2.map(item => ({
            "Client Name": String(item.clientname ?? ""),
            "IP Address": String(item.clientworkstationips ?? "")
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
            "PIR IP"
        );

        XLSX.writeFile(
            workbook,
            `UpdatedPIRIPData_${new Date().toISOString().split('T')[0]}.xlsx`
        );

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});

// Supervisor IP
function SupervisorIPAddressDetails() {
    let table3 = $('#SupervisorTable').DataTable();

    $.ajax({
        url: '/CMEMaster/SupervisorIPAddressDetails',
        type: 'GET',
        data: {
            clientId: $("#clientDropdown").val(),
        },
        success: function (response) {
            tableData3 = response; // Save for Excel export
            if (!response || response.length === 0) {
                table3.clear().draw();
                return;
            }
            let rows = response.map(item => [   
                item.clientname,
                item.clientworkstationips
            ]);

            table3.clear();
            table3.rows.add(rows);
            table3.draw(false);
        },

        error: function () {
            alert("Error loading data");
        },

        complete: function () {
            $("#pageLoader").hide();
        }
    });
}

$("#excelBtn3").click(function () {

    if (!tableData3 || tableData3.length === 0) {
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
        const excelData = tableData3.map(item => ({
            "Client Name": String(item.clientname ?? ""),
            "IP Address": String(item.clientworkstationips ?? "")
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
            "Supervisor IP"
        );

        XLSX.writeFile(
            workbook,
            `UpdatedSupervisorIPData_${new Date().toISOString().split('T')[0]}.xlsx`
        );

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});

// Save And Update
function updateCMEMaster() {

    var statusDropdown = $("#statusDropdown").val();
    var clientDropdown = $("#clientDropdown").val();


    editUserCode = sessionStorage.getItem("EditUserCode");
    $.ajax({
        url: '/CMEMaster/UpdateCMEMaster',
        type: 'POST',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            Comments: $("#txtComment").val(),
            TYPE: "AD",
            IsActive: $('#active').is(':checked') ? 1 : 0,
            editUserCode: editUserCode
        },
        success: function (res) {
            if (res.success) {
                alert(res.message);
                window.location.href = "/CMEMaster/CMEMaster?t=" + new Date().getTime();
            }
            else {
                alert(res.message);
            }
        },
        error: function () {
            alert("Something went wrong.");
            $("#txtComment").focus();

        }
    });

}

