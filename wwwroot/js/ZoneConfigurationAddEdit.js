let ClientName;
let editUserCode;
let tableData = [];
let editingSrNo = null;
var AlarmCodeCheck = 0;
var HeaderCheck = 0;

// ======================================================
// DOCUMENT READY
// ======================================================

$(document).ready(function () {

    const params = new URLSearchParams(window.location.search);
    const srNo = params.get("id");
    const client = params.get("client");
    const panelModel = params.get("panelModel");
    const panelType = params.get("panelType");
    const code = params.get("code");
    editUserCode = sessionStorage.getItem("EditUserCode");
    // Load both dropdowns first
    Promise.all([loadPanelModel(), loadPanelType()]).then(function () {

        console.log("Dropdown options:", $("#panelTypeDropdown option").map(function () {
            return {
                value: $(this).val(),
                text: $(this).text()
            };
        }).get());


        // Get saved client
        let savedClient = sessionStorage.getItem("selectedClient");
        if (savedClient) {
            $("#clientDropdown").val(savedClient);
        }
        // Change button text
        // if (editUserCode) {
        //     $("#saveBtn").html('<i class="bi bi-save"></i> Update');
        // } else {
        //     $("#saveBtn").html('<i class="bi bi-save"></i> Save');
        // }
        // ADD MODE
        if (!editUserCode) {
            $("#clientDropdown").prop("disabled", false);
            $("#panelModelDropdown").prop("disabled", false);
            $("#panelTypeDropdown").prop("disabled", false);
        }
        // EDIT MODE
        else {
            $("#clientDropdown").prop("disabled", true);
            $("#panelModelDropdown").prop("disabled", true);
            $("#panelTypeDropdown").prop("disabled", true);
            // Now options are already loaded
            $("#clientDropdown").val(client);
            $("#panelModelDropdown").val(panelModel);
            $("#panelTypeDropdown").val(code);
            // Load dependent list after values are selected
            LoadShowList(client, panelModel, panelType);
        }
    }).catch(function (error) {
        console.error("Dropdown loading error:", error);
    });
});


// ======================================================
// CLIENT CHANGE
// ======================================================
$("#clientDropdown").change(function () {
    sessionStorage.setItem("selectedClient", $(this).val());
});

// ======================================================
// SAVE BUTTON
// ======================================================
$("#saveBtn").click(function () {
    AddEditZoneConfiguration();
});

// ======================================================
// CANCEL BUTTON
// ======================================================
$("#cancelBtn").click(function () {
    window.location.href = "/ZoneConfiguration/ZoneConfiguration?t=" + new Date().getTime();
});

// ======================================================
// NEW BUTTON
// ======================================================
$("#newBtn").click(function () {
    $("#txtAlarmCode").val("");
    $("#txtAlarmName").val("");
    $("#txtDescription").val("");
    $("#txtCameraNo").val("");
    $("#divChildElement").css("display", "block");
});

// ======================================================
// SHOW BUTTON
// ======================================================
$("#showBtn").click(function () {
    let clientCode = $("#clientDropdown").val();
    let panelModel = $("#panelModelDropdown option:selected").text();
    let panelType = $("#panelTypeDropdown").val();
    $("#divChildElement").css("display", "none");
    LoadShowList(clientCode, panelModel, panelType);
});

// ======================================================
// LOAD PANEL MODEL
// ======================================================
function loadPanelModel() {
    return $.ajax({
        url: "/ZoneConfiguration/GetListPanelModelZoneConfiguration",
        type: "GET"
    }).then(function (response) {
        var ddl = $("#panelModelDropdown");
        ddl.empty();
        $.each(response, function (i, item) {
            ddl.append(
                $("<option>", {
                    value: item.panelmodel,
                    text: item.panelmodel
                })
            );
        });
    }).catch(function () {
        alert("Unable to load panel model.");
        throw new Error("Unable to load panel model.");
    });
}

// ======================================================
// LOAD PANEL TYPE
// ======================================================
function loadPanelType() {
    return $.ajax({
        url: "/ZoneConfiguration/GetListPanelTypeZoneConfiguration",
        type: "GET"
    }).then(function (response) {
        var ddl = $("#panelTypeDropdown");
        ddl.empty();
        $.each(response, function (i, item) {
            ddl.append(
                $("<option>", {
                    value: item.code,
                    text: item.name
                })
            );
        });
    }).catch(function () {
        alert("Unable to load panel type.");
        throw new Error("Unable to load panel type.");
    });
}
// ======================================================
// LOAD DATATABLE
// ======================================================
function LoadShowList(clientCode, panelModel, panelType) {
    let table = $("#ZoneConfigTable").DataTable();
    $.ajax({
        url: "/ZoneConfiguration/GetShowZoneConfiguration?t=" + new Date().getTime(),
        type: "GET",
        data: {
            clientCode: clientCode,
            panelModel: panelModel,
            panelType: panelType
        },
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        // --------------------------------------------------
        // BEFORE SEND
        // --------------------------------------------------
        beforeSend: function () {
            $("#pageLoader").css("display", "flex");
            table.clear().draw();
            table.search("").draw();
        },
        // --------------------------------------------------
        // SUCCESS
        // --------------------------------------------------
        success: function (response) {
            tableData = response;
            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }
            let rows = response.map(function (item) {
                return [
                    item.alarmcode,
                    item.alarmname,
                    item.alarmdesc,
                    item.cameranumber,
                    getAlarmTypeText(item.alarmtype),
                    getYesNoText(item.iscritical),
                    getYesNoText(item.ismotion),
                    getYesNoText(item.sendmail),
                    // Edit
                    '<button type="button" ' + 'class="btn btn-sm btn-primary" ' + 'onclick="Update(' + item.srno + ')">' + '<b>Edit</b>' + '</button>'
                ];
            });
            table.clear();
            table.rows.add(rows);
            table.draw(false);
        },
        // --------------------------------------------------
        // ERROR
        // --------------------------------------------------
        error: function () {
            alert("Error loading data");
        },
        // --------------------------------------------------
        // COMPLETE
        // --------------------------------------------------
        complete: function () {
            $("#pageLoader").hide();
        }
    });
}

// ======================================================
// ALARM TYPE TEXT
// ======================================================
function getAlarmTypeText(value) {
    return value == "V" ? "Video Required" : "Notification";
}

// ======================================================
// YES / NO TEXT
// ======================================================
function getYesNoText(value) {
    return value == 1 ? "Yes" : "No";
}

// ======================================================
// EDIT ROW
// ======================================================
function Update(srno) {
    let table = $("#ZoneConfigTable").DataTable();
    // Find record from original API data
    let item = tableData.find(function (x) {
        return String(x.srno) === String(srno);
    });
    if (!item) {
        alert("Record not found.");
        return;
    }
    editingSrNo = srno;
    // Find DataTable row
    let row = table.rows().indexes().filter(function (index) {
        let rowData = table.row(index).data();
        return rowData && String(tableData[index]?.srno) === String(srno);
    });
    // Safer method: search all DataTable rows
    let rowIndex = -1;
    table.rows().every(function () {
        let data = this.data();
        if (data) {
            let code = data[0];
            if (String(code) === String(item.alarmcode)) {
                rowIndex = this.index();
            }
        }
    });
    if (rowIndex === -1) {
        alert("Unable to find row.");
        return;
    }
    let rowNode = table.row(rowIndex).node();
    let cells = $(rowNode).find("td");
    // ==================================================
    // ALARM CODE
    // ==================================================
    $(cells[0]).html('<input type="text" ' + 'class="form-control form-control-sm editAlarmCode" ' + 'value="' + escapeHtml(item.alarmcode) + '">');
    // ==================================================
    // ALARM NAME
    // ==================================================
    $(cells[1]).html('<input type="text" ' + 'class="form-control form-control-sm editAlarmName" ' + 'value="' + escapeHtml(item.alarmname) + '">');
    // ==================================================
    // DESCRIPTION
    // ==================================================
    $(cells[2]).html('<input type="text" ' + 'class="form-control form-control-sm editAlarmDesc" ' + 'value="' + escapeHtml(item.alarmdesc) + '">');
    // ==================================================
    // CAMERA NUMBER
    // ==================================================
    $(cells[3]).html('<input type="text" ' + 'class="form-control form-control-sm editCameraNumber" ' + 'value="' + escapeHtml(item.cameranumber) + '">');
    // ==================================================
    // ALARM TYPE DROPDOWN
    // ==================================================
    $(cells[4]).html('<select class="form-select form-select-sm editAlarmType">' + '<option value="V" ' + (item.alarmtype == "V" ? "selected" : "") + '>Video Required</option>' + '<option value="N" ' + (item.alarmtype == "N" ? "selected" : "") + '>Notification</option>' + '</select>');
    // ==================================================
    // IS CRITICAL DROPDOWN
    // ==================================================
    $(cells[5]).html('<select class="form-select form-select-sm editIsCritical">' + '<option value="1" ' + (item.iscritical == 1 ? "selected" : "") + '>Yes</option>' + '<option value="0" ' + (item.iscritical == 0 ? "selected" : "") + '>No</option>' + '</select>');
    // ==================================================
    // IS MOTION DROPDOWN
    // ==================================================
    $(cells[6]).html('<select class="form-select form-select-sm editIsMotion">' + '<option value="1" ' + (item.ismotion == 1 ? "selected" : "") + '>Yes</option>' + '<option value="0" ' + (item.ismotion == 0 ? "selected" : "") + '>No</option>' + '</select>');
    // ==================================================
    // SEND MAIL DROPDOWN
    // ==================================================
    $(cells[7]).html('<select class="form-select form-select-sm editSendMail">' + '<option value="1" ' + (item.sendmail == 1 ? "selected" : "") + '>Yes</option>' + '<option value="0" ' + (item.sendmail == 0 ? "selected" : "") + '>No</option>' + '</select>');
    // ==================================================
    // ACTION BUTTON
    // ==================================================
    $(cells[8]).html('<button type="button" ' + 'class="btn btn-sm btn-success me-1" ' + 'onclick="SaveRow(' + srno + ')">' + '<b>Update</b>' + '</button>');
}

// ======================================================
// SAVE EDITED ROW
// ======================================================
function SaveRow(srno) {
    let table = $("#ZoneConfigTable").DataTable();
    let rowIndex = -1;
    table.rows().every(function () {
        let data = this.data();
        if (data && String(data[0]) === String(tableData.find(x => String(x.srno) === String(srno))?.alarmcode)) {
            rowIndex = this.index();
        }
    });
    if (rowIndex === -1) {
        alert("Row not found.");
        return;
    }
    let rowNode = table.row(rowIndex).node();
    // ==================================================
    // GET VALUES
    // ==================================================
    let alarmCode = $(rowNode).find(".editAlarmCode").val();
    let alarmName = $(rowNode).find(".editAlarmName").val();
    let alarmDesc = $(rowNode).find(".editAlarmDesc").val();
    let cameraNumber = $(rowNode).find(".editCameraNumber").val();
    let alarmType = $(rowNode).find(".editAlarmType").val();
    let isCritical = $(rowNode).find(".editIsCritical").val();
    let isMotion = $(rowNode).find(".editIsMotion").val();
    let sendMail = $(rowNode).find(".editSendMail").val();
    // ==================================================
    // VALIDATION
    // ==================================================
    if (alarmCode == "") {
        alert("Please enter Alarm Code.");
        return;
    }
    if (alarmName == "") {
        alert("Please enter Alarm Name.");
        return;
    }
    // ==================================================
    // AJAX UPDATE
    // ==================================================


    CheckAlarmCodeIsUniqueEdit(srno, $("#clientDropdown").val(), $("#panelModelDropdown option:selected").text(), $("#panelTypeDropdown").val(), alarmCode);
    if (AlarmCodeCheck == 1) {
        alert("Alarm Code already exsists.");
    } else {
        $.ajax({
            url: "/ZoneConfiguration/UpdateAlarmMasterDetail",
            type: "POST",
            data: {
                RecordNo: srno,
                Alarm_Code: alarmCode,
                Alarm_Name: alarmName,
                Alarm_Desc: alarmDesc,
                Camera_Number: cameraNumber,
                Alarm_Type: alarmType,
                IsCritical: isCritical,
                IsMotion: isMotion,
                SendMail: sendMail
            },
            success: function (res) {
                if (res.success) {
                    alert(res.message);
                    // Reload table
                    let clientCode = $("#clientDropdown").val();
                    let panelModel = $("#panelModelDropdown option:selected").text();
                    let panelType = $("#panelTypeDropdown").val();
                    LoadShowList(clientCode, panelModel, panelType);
                    editingSrNo = null;
                } else {
                    alert(res.message);
                }
            },
            error: function (xhr) {
                alert("Error updating record.");
            }
        });
    }
}

// ======================================================
// HTML ESCAPE
// ======================================================
function escapeHtml(value) {
    if (value == null) {
        return "";
    }
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

// ======================================================
// EXCEL EXPORT
// ======================================================
$("#excelBtn").click(function () {
    if (!tableData || tableData.length === 0) {
        alert("No data available.");
        return;
    }
    const btn = $(this);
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
    btn.prop("disabled", true);
    btn.html(` <span class="spinner-border spinner-border-sm me-1"></span> Downloading...    `);
    setTimeout(function () {
        const excelData = tableData.map(function (item) {
            return {
                "Alarm Code": sanitizeExcelValue(item.alarmcode),
                "Alarm Name": sanitizeExcelValue(item.alarmname),
                "Description": sanitizeExcelValue(item.alarmdesc),
                "Camera No": sanitizeExcelValue(item.cameranumber),
                "Alarm Type": sanitizeExcelValue(item.alarmtype == "V" ? "Video Required" : "Notification"),
                "Is Critical": sanitizeExcelValue(item.iscritical == 1 ? "Yes" : "No"),
                "Is Motion": sanitizeExcelValue(item.ismotion == 1 ? "Yes" : "No"),
                "Notify Email": sanitizeExcelValue(item.sendmail == 1 ? "Yes" : "No")
            };
        });
        const worksheet = XLSX.utils.json_to_sheet(excelData);
        // Force all worksheet cells to string type
        Object.keys(worksheet).forEach(function (cell) {
            if (cell.startsWith("!")) {
                return;
            }
            worksheet[cell].t = "s";
        });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Zone Configuration Data List");
        XLSX.writeFile(workbook, "ZoneConfigurationData_" + new Date().toISOString().split("T")[0] + ".xlsx");
        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);
    }, 300);
});

// ======================================================
// SAVE AND UPDATE
// ======================================================
function AddEditZoneConfiguration() {

    var AlarmCode = $("#txtAlarmCode").val();

    if (AlarmCode == "") {
        alert("Please Enter Alarm Code.");
        $("#txtAlarmCode").focus();
        return;

    } else {

        CheckAlarmCodeIsUnique($("#cmbClientMaster").val(), $("#cmbPanel option:selected").text(), $("#cmbPanelType").val(), $("#txtCode").val());

        if (AlarmCodeCheck == 1) {
            alert("Alarm Code already exsists.");
            return;
        } else {
            CheckHeaderUnique($("#cmbClientMaster").val(), $("#cmbPanel option:selected").text(), $("#txtCode").val());
            var editUserCode = sessionStorage.getItem("EditUserCode");

            // If no edit code, Header = 0
            // If edit code exists, Header = 1
            var Header = HeaderCheck;

            $.ajax({
                url: "/ZoneConfiguration/InsertAlarmMasterHeaderDetail",
                type: "POST",
                cache: false,

                headers: {
                    "Cache-Control": "no-cache, no-store, must-revalidate",
                    "Pragma": "no-cache",
                    "Expires": "0"
                },
                data: {
                    Header: Header,
                    RefSrNoHeader: editUserCode,
                    ClientSite: $("#clientDropdown").val(),
                    PanelModel: $("#panelModelDropdown").val(),
                    PanelType: $("#panelTypeDropdown").val(),
                    Alarm_Code: $("#txtAlarmCode").val(),
                    Alarm_Name: $("#txtAlarmName").val(),
                    Alarm_Desc: $("#txtDescription").val(),
                    Camera_Number: $("#txtCameraNo").val(),
                    Alarm_Type: $("#alarmTypeDropdown").val(),
                    PanelModelText: $("#panelModelDropdown option:selected").text(),
                    IsCritical: $("#isCriticalDropdown").val(),
                    IsMotion: $("#isMotionDropdown").val(),
                    SendMail: $("#notifyEmailDropdown").val()
                },
                success: function (res) {
                    if (res.success) {
                        alert(res.message);
                        window.location.href = "/ZoneConfiguration/ZoneConfiguration?t=" + new Date().getTime();
                    }
                    else {
                        alert(res.message);
                    }
                },

                error: function (xhr, status, error) {
                    alert("Something went wrong.");
                    $("#txtAlarmCode").focus();
                }
            });
        }
    }
}

function CheckAlarmCodeIsUnique(ClientSite, PanelModelText, PanelType, Alarm_code) {
    AlarmCodeCheck = 0;
    $.ajax({
        type: "POST",
        url: "/ZoneConfiguration/CheckAlarmCodeIsUnique",
        data: {
            ClientSite: ClientSite,
            PanelModelText: PanelModelText,
            PanelType: PanelType,
            Alarm_Code: Alarm_code
        },
        dataType: "json",
        async: false,
        cache: false,
        success: function (data) {
            if (data.success === false && data.isUnique === false) {
                AlarmCodeCheck = 1;
                return true;
            } else {
                AlarmCodeCheck = 0;
                return false;
            }
        },
        error: function (xhr, status, error) {
            AlarmCodeCheck = 0;
            return false;
        }
    });
    return AlarmCodeCheck;
}

function CheckAlarmCodeIsUniqueEdit(RecordNo, ClientSite, PanelModelText, PanelType, Alarm_Code) {
    AlarmCodeCheck = 0;
    $.ajax({
        type: "POST",
        url: "/ZoneConfiguration/CheckAlarmCodeIsUniqueEdit",
        data: {
            RecordNo: RecordNo,
            ClientSite: ClientSite,
            PanelModelText: PanelModelText,
            PanelType: PanelType,
            Alarm_Code: Alarm_Code
        },
        dataType: "json",
        async: false,
        cache: false,
        success: function (data) {
            if (data.success === false && data.isUnique === false) {
                AlarmCodeCheck = 1;
                return true;
            } else {
                AlarmCodeCheck = 0;
                return false;
            }
        },
        error: function (xhr, status, error) {
            AlarmCodeCheck = 0;
            return false;
        }
    });
    return AlarmCodeCheck;
}
function CheckHeaderUnique(ClientSite, PanelModel, PanelType) {
    var HeaderCheck = 0;
    $.ajax({
        type: "POST",
        url: "/ZoneConfiguration/CheckHeaderUnique",
        data: {
            ClientSite: ClientSite,
            PanelModel: PanelModel,
            PanelType: PanelType
        },
        dataType: "json",
        async: false,
        cache: false,
        success: function (data) {
            if (data.success === true) {
                // Header already exists
                if (data.value === "1") {
                    HeaderCheck = 1;
                }
                else {
                    HeaderCheck = 0;
                }
            }
            else {
                HeaderCheck = 0;
            }
        },
        error: function (xhr, status, error) {
            HeaderCheck = 0;
        }
    });
    return HeaderCheck;
}