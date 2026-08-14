let table;
let ClientName;

let tableData = [];

// AD / PIR / Supervisor data
let tableData1 = [];
let tableData2 = [];
let tableData3 = [];

let ipDetailsTable;

$(document).ready(function () {

    BindClientDropdown();

    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    IPAddressDetails();
    PIRIPAddressDetails();
    SupervisorIPAddressDetails();

    LoadReport();

    ipDetailsTable = $('#tblIPDetails').DataTable({
        paging: true,
        searching: true,
        ordering: true,
        pageLength: 5,
        lengthChange: false
    });
});

// ============================================================
// Save Edit Button Click
// ============================================================

$("#saveBtn").click(function () {
    CMEMasterAdd();
});


// ============================================================
// CLIENT DROPDOWN CHANGE
// ============================================================

$("#clientDropdown").change(function () {

    sessionStorage.setItem(
        "selectedClient",
        $(this).val()
    );

    IPAddressDetails();
    PIRIPAddressDetails();
    SupervisorIPAddressDetails();

    LoadReport();
});


// ============================================================
// BIND CLIENT DROPDOWN
// ============================================================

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


// ============================================================
// STATUS CHANGE
// ============================================================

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

        var savedClient =
            sessionStorage.getItem("selectedClient");

        if (savedClient) {
            ddl.val(savedClient);
        }
    }

    // Reload data according to selected status
    LoadReport();

});


// ============================================================
// GET STATUS
// ============================================================

function GetStatus() {

    let val = $("#statusDropdown").val();

    return val == "AD" ? "AD" : val == "PIR" ? "PIR" : "Supervisor";
}


// ============================================================
// GET CURRENT DATA ACCORDING TO STATUS
// ============================================================

function GetCurrentData() {

    let status = GetStatus();

    return status == "AD" ? tableData1 : status == "PIR" ? tableData2 : tableData3;
}


// ============================================================
// GET CURRENT clientworkstationips
// ============================================================

function GetCurrentIPString() {

    let currentData = GetCurrentData();

    if (!currentData) {
        return "";
    }


    // If API response is array
    if (Array.isArray(currentData)) {

        if (currentData.length === 0) {
            return "";
        }

        return currentData[0].clientworkstationips || "";
    }

    // If API response is object
    return currentData.clientworkstationips || "";
}


// ============================================================
// GET IP SET
//
// Example:
// 10.11.1.160|10.11.1.157
//
// Converts to:
// Set {
//   10.11.1.160,
//   10.11.1.157
// }
// ============================================================

function GetSelectedIPs() {

    let ipString = GetCurrentIPString();

    if (!ipString) {
        return new Set();
    }

    return new Set(
        ipString.split("|").map(function (x) {
                return x.trim();
            })
            .filter(function (x) {
                return x !== "";
            })
    );
}


// ============================================================
// SET IP STRING BACK INTO tableData1/2/3
// ============================================================

function SetCurrentIPString(newIPString) {

    let status = GetStatus();

    let currentData =
        status == "AD" ? tableData1 : status == "PIR" ? tableData2 : tableData3;

    if (!currentData) {
        return;
    }

    // Array response
    if (Array.isArray(currentData)) {

        if (currentData.length > 0) {

            currentData[0].clientworkstationips =
                newIPString;
        }
    }

    // Object response
    else {

        currentData.clientworkstationips =
            newIPString;
    }
}


// ============================================================
// LOAD CME IP DATATABLE
// ============================================================

function LoadReport() {

    let table =
        $('#CMEIPTable').DataTable();

    let status =
        GetStatus();


    // Get selected IPs for current status
    let selectedIPs =
        GetSelectedIPs();

    $.ajax({

        url: '/CMEMaster/CMEIP',
        type: 'GET',
        data: {
            clientId:
                $("#clientDropdown").val()
        },

        beforeSend: function () {

            $("#pageLoader").css(
                "display",
                "flex"
            );
        },


        success: function (response) {
            tableData = response;
            if (!response ||
                response.length === 0) {
                   
                table.clear().draw();

                return;
            }


            // ==================================================
            // CREATE DATATABLE ROWS
            // ==================================================

            let rows =
                response.map(function (item) {

                    let ip =
                        item.ipaddress;


                    let isChecked =
                        selectedIPs.has(ip);


                    return [
                        item.pcname,
                        item.ipaddress,
                        status,
                        '<input type="checkbox" ' + 'class="rowCheckbox" ' + 'data-ip="' + ip + '" ' + (isChecked ? 'checked' : '') + '>'
                    ];
                });


            table.clear();

            table.rows.add(rows);

            table.draw(false);
        },


        error: function (xhr) {
            alert(
                "Error loading data"
            );
        },


        complete: function () {

            $("#pageLoader").hide();
        }
    });
}


// ============================================================
// CHECKBOX CHANGE
// ============================================================

$(document).on(
    "change",
    ".rowCheckbox",
    function () {

        let ip =
            $(this).attr("data-ip");


        let selectedIPs =
            GetSelectedIPs();


        // ====================================================
        // CHECK
        // ====================================================

        if ($(this).is(":checked")) {

            selectedIPs.add(ip);
        }


        // ====================================================
        // UNCHECK
        // ====================================================

        else {

            selectedIPs.delete(ip);
        }


        // ====================================================
        // CONVERT SET TO STRING
        //
        // Example:
        // 10.11.1.160|10.11.1.157
        // ====================================================

        let newIPString =
            Array.from(selectedIPs).join("|");


        // Save into current status data
        SetCurrentIPString(
            newIPString
        );

    }
);


// ============================================================
// DATATABLE DRAW
//
// Required because DataTable pagination/search can redraw rows.
// ============================================================

$("#CMEIPTable").on(
    "draw.dt",
    function () {

        let selectedIPs =
            GetSelectedIPs();


        $(".rowCheckbox").each(
            function () {

                let ip =
                    $(this).attr("data-ip");


                $(this).prop(
                    "checked",
                    selectedIPs.has(ip)
                );

            }
        );
    }
);


// ============================================================
// EXCEL - CME IP
// ============================================================

$("#excelBtn").click(function () {

    if (!tableData ||
        tableData.length === 0) {

        alert(
            "No data available."
        );

        return;
    }


    const btn = $(this);

    const originalHtml =
        btn.html();


    btn.prop(
        "disabled",
        true
    );


    btn.html(`
        <span class="spinner-border spinner-border-sm me-1"></span>
        Downloading...
    `);


    setTimeout(() => {

        const excelData =
            tableData.map(item => ({

                "PC Name":
                    String(
                        item.pcname ?? ""
                    ),

                "IP Address":
                    String(
                        item.ipaddress ?? ""
                    ),

                "Status":
                    String(
                        item.clientname ?? ""
                    )

            }));


        const worksheet =
            XLSX.utils.json_to_sheet(
                excelData
            );


        Object.keys(worksheet).forEach(
            cell => {

                if (cell.startsWith("!"))
                    return;

                worksheet[cell].t = "s";
            }
        );


        const workbook =
            XLSX.utils.book_new();


        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "CME IP Details"
        );


        XLSX.writeFile(
            workbook,
            `CMEIPDetailsData_${new Date().toISOString().split('T')[0]}.xlsx`
        );


        btn.prop(
            "disabled",
            false
        );

        btn.html(
            originalHtml
        );

    }, 300);
});


// ============================================================
// AD IP DETAILS
// ============================================================

function IPAddressDetails() {
    $.ajax({
        url: '/CMEMaster/IPAddressDetails',
        type: 'GET',
        data: {
            clientId: $("#clientDropdown").val()
        },
        success: function (response) {
            tableData1 = response;

            ipDetailsTable.clear();
            if (!response || response.length === 0) {
                ipDetailsTable.draw();
                $("#lblADCount").text("0");
                return;
            }

            let totalADCount = 0;
            let serialNo = 1;
            let rows = [];

            $.each(response, function (index, item) {
                if (item.clientworkstationips &&
                    item.clientworkstationips.trim() !== "") {
                    let ips = item.clientworkstationips
                        .split('|')
                        .map(function (ip) {
                            return ip.trim();
                        })
                        .filter(function (ip) {
                            return ip !== "";
                        });

                    $.each(ips, function (i, ip) {
                        rows.push([
                            serialNo,
                            ip
                        ]);
                        serialNo++;
                    });
                    totalADCount += ips.length;
                }
            });

            ipDetailsTable
                .rows
                .add(rows)
                .draw();

            $("#lblADCount").text(totalADCount);

            if (GetStatus() === "AD") {
                LoadReport();
            }
        },

        error: function () {
            alert("Error loading AD IP data");
        },

        complete: function () {
            $("#pageLoader").hide();
        }
    });
}

// ============================================================
// PIR IP DETAILS
// ============================================================

function PIRIPAddressDetails() {
    $.ajax({
        url: '/CMEMaster/PIRIPAddressDetails',
        type: 'GET',
        data: {
            clientId: $("#clientDropdown").val()
        },
        success: function (response) {
            tableData2 = response;

            ipDetailsTable.clear();
            if (!response || response.length === 0) {
                ipDetailsTable.draw();
                $("#lblPIRCount").text("0");
                return;
            }

            let totalPIRCount = 0;
            let serialNo = 1;
            let rows = [];

            $.each(response, function (index, item) {
                if (item.clientworkstationips &&
                    item.clientworkstationips.trim() !== "") {
                    let ips = item.clientworkstationips
                        .split('|')
                        .map(function (ip) {
                            return ip.trim();
                        })
                        .filter(function (ip) {
                            return ip !== "";
                        });

                    $.each(ips, function (i, ip) {
                        rows.push([
                            serialNo,
                            ip
                        ]);
                        serialNo++;
                    });
                    totalPIRCount += ips.length;
                }
            });

            ipDetailsTable
                .rows
                .add(rows)
                .draw();

            $("#lblPIRCount").text(totalPIRCount);
            if (GetStatus() === "PIR") {
                LoadReport();
            }
        },
        error: function () {
            alert("Error loading PIR IP data");
        },
        complete: function () {
            $("#pageLoader").hide();
        }
    });
}

// ============================================================
// SUPERVISOR IP DETAILS
// ============================================================

function SupervisorIPAddressDetails() {
    $.ajax({
        url: '/CMEMaster/SupervisorIPAddressDetails',
        type: 'GET',
        data: {
            clientId: $("#clientDropdown").val()
        },
        success: function (response) {
            tableData3 = response;

            // Clear old DataTable data
            ipDetailsTable.clear();
            // No data
            if (!response || response.length === 0) {
                ipDetailsTable.draw();
                $("#lblSupervisorCount").text("0");
                return;
            }

            let totalSupervisorCount = 0;
            let serialNo = 1;
            let rows = [];
            $.each(response, function (index, item) {
                if (item.clientworkstationips &&
                    item.clientworkstationips.trim() !== "") {
                    let ips = item.clientworkstationips
                        .split('|')
                        .map(function (ip) {
                            return ip.trim();
                        })
                        .filter(function (ip) {
                            return ip !== "";
                        });
                    $.each(ips, function (i, ip) {
                        rows.push([
                            serialNo,
                            ip
                        ]);
                        serialNo++;
                    });
                    totalSupervisorCount += ips.length;
                }
            });
            // Add data to DataTable
            ipDetailsTable
                .rows
                .add(rows)
                .draw();

            // Bind count
            $("#lblSupervisorCount").text(totalSupervisorCount);

            if (GetStatus() === "Supervisor") {
                LoadReport();
            }
        },
        error: function (xhr) {
            alert("Error loading Supervisor IP data");
        },

        complete: function () {
            $("#pageLoader").hide();
        }
    });
}

// ============================================================
// SAVE / UPDATE CME MASTER
// ============================================================

function updateCMEMaster() {

    var statusDropdown =
        $("#statusDropdown").val();

    var clientDropdown =
        $("#clientDropdown").val();


    // ========================================================
    // GET AD IPs
    // ========================================================

    let ADIPs = "";

    if (tableData1 &&
        tableData1.length > 0) {

        ADIPs =
            tableData1[0].clientworkstationips || "";
    }


    // ========================================================
    // GET PIR IPs
    // ========================================================

    let PIRIPs = "";

    if (tableData2 &&
        tableData2.length > 0) {

        PIRIPs =
            tableData2[0].clientworkstationips || "";
    }


    // ========================================================
    // GET SUPERVISOR IPs
    // ========================================================

    let SupervisorIPs = "";

    if (tableData3 &&
        tableData3.length > 0) {

        SupervisorIPs =
            tableData3[0].clientworkstationips || "";
    }
    editUserCode =
        sessionStorage.getItem(
            "EditUserCode"
        );

    $.ajax({
        url:'/CMEMaster/UpdateCMEMaster',
        type:'POST',
        cache:false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma":"no-cache",
            "Expires":"0"
        },
        data: {
            Comments: $("#txtComment").val(),
            TYPE: statusDropdown,
            IsActive:$('#active').is(':checked') ? 1 : 0,
            editUserCode: editUserCode,
            clientId: clientDropdown,
            ADIPs: ADIPs,
            PIRIPs: PIRIPs,
            SupervisorIPs: SupervisorIPs
        },
        success: function (res) {
            if (res.success) {
                alert(res.message);
                window.location.href ="/CMEMaster/CMEMaster?t=" + new Date().getTime();
            }
            else {
                alert( res.message );
            }
        },
        error: function (xhr) {
            alert("Something went wrong.");
        }
    });
}

function CMEMasterAdd() {
    let selectedIPs = [];

    $("#CMEIPTable tbody .rowCheckbox:checked").each(function () {
        selectedIPs.push($(this).data("ip"));
    });

    // Convert IPs to | separated string
    let ipString = selectedIPs.join("|");


    $.ajax({
        url: '/CMEMaster/UpdateCMEMaster',
        type: 'POST',
        data: {
            ClientId: $("#clientDropdown").val(),
            Status: $("#statusDropdown").val(),
            IPAddress: ipString
        },
        success: function (response) {

            if (response.success) {
                alert(response.message);
            }
            else {
                alert(response.message);
            }
        },
        error: function () {
            alert("Something went wrong.");
        }
    });

}

$(document).on("click", ".moreInfo", function () {
    debugger
    // Get which card was clicked
    let type = $(this).data("type");

    console.log("Clicked:", type);

    // Change modal title
    $("#ipDetailsModalLabel").html(
        '<i class="bi bi-pc-display-horizontal text-primary me-2"></i>' +
        type + ' IP Details'
    );

    // Clear old data
    $("#tblIPDetails tbody").empty();

    // Clear search
    $("#txtSearchIP").val("");

    // Load data according to card
    if (type === "AD") {

        IPAddressDetails();

    }
    else if (type === "PIR") {

        PIRIPAddressDetails();

    }
    else if (type === "Supervisor") {

        SupervisorIPAddressDetails();

    }

    // Open modal
    let modal =
        new bootstrap.Modal(
            document.getElementById("ipDetailsModal")
        );

    modal.show();

});