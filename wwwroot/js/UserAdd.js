let ClientName;
let editUserCode = 0;

$(document).ready(function () {
    let savedClient = sessionStorage.getItem("selectedClient");
    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    LoadUserList();
    LoadRoleList();

    editUserCode = sessionStorage.getItem("EditUserCode");
    if (editUserCode) {
        $("#saveBtn").html('<i class="bi bi-save"></i> Update');
        LoadUserDetails(editUserCode);
    }
    else {
        $("#saveBtn").html('<i class="bi bi-save"></i> Save');
    }
});


$("#saveBtn").click(function () {
    if (editUserCode)
        UpdateUser();
    else
        UserAdd();
});


$("#cancelBtn").click(function () {
    window.location.href = "/UserList/UserList?t=" + new Date().getTime();
});

function LoadUserList() {

    $.ajax({
        url:'/UserList/GetUserList',
        type: 'GET',
        success: function (response) {

            var ddl = $("#UserTypeDropDown");
            ddl.empty();

            $.each(response, function (i, item) {
                //console.log(item);
                ddl.append(
                    $('<option>', {
                        value: item.srNo,
                        text: item.userType
                    })
                );

            });
        },
        error: function () {
            alert("Unable to load UserType list.");
        }
    });

}


function LoadRoleList() {

    $.ajax({
        url:'/UserList/GetRoleList',
        type: 'GET',
        success: function (response) {

            var ddl = $("#RoleDropDown");
            ddl.empty();

            $.each(response, function (i, item) {
                //console.log(item);
                ddl.append(
                    $('<option>', {
                        value: item.code,
                        text: item.roleName
                    })
                );

            });
        },
        error: function () {
            alert("Unable to load Role list.");
        }
    });

}

function UserAdd() {

    var FName = $("#txtFName").val();
    var LName = $("#txtLName").val();
    var EMail = $("#txtEmail").val();

    if (FName == "") {
        alert("Please Enter First Name.");
        $("#txtFName").focus();
        return;
    }

    if (LName == "") {
        alert("Please Enter Last Name.");
        $("#txtLName").focus();
        return;
    }

    if (EMail === "") {
        alert("Please enter Email ID.");
        $("#txtEmail").focus();
        return;
    }

    // Email Format Validation
    var mailformat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!mailformat.test(EMail)) {
        alert("Please enter a valid Email ID.");
        $("#txtEmail").focus();
        return;
    }

    $.ajax({
        url: DNAME + '/UserList/AddUser',
        type: 'POST',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            FirstName: $("#txtFName").val(),
            LastName: $("#txtLName").val(),
            EMail: $("#txtEmail").val(),
            ContactNo: $("#txtContact").val(),
            //ClientCode: $("#clientDropdown").val(),
            UserType: $("#UserTypeDropDown").val(),
            Role_Code: $("#RoleDropDown").val()
        },
        success: function (res) {
            if (res.success) {
                alert(res.message);
                window.location.href = DNAME + "/UserList/UserList?t=" + new Date().getTime();
            }
            else {
                alert(res.message);
            }
        },
        error: function () {
            alert("Something went wrong.");
        }
    });

}

function UpdateUser() {

    $.ajax({
        url:"/UserList/UpdateUser",
        type: "POST",
        data: {
            Code: editUserCode,
            FirstName: $("#txtFName").val(),
            LastName: $("#txtLName").val(),
            EMail: $("#txtEmail").val(),
            ContactNo: $("#txtContact").val(),
            UserType: $("#UserTypeDropDown").val(),
            Role_Code: $("#RoleDropDown").val()
        },

        success: function (res) {
            if (res.success) {
                alert(res.message);
                sessionStorage.removeItem("EditUserCode");
                window.location.href ="/UserList/UserList?t=" + new Date().getTime();
            }
            else {
                alert(res.message);
            }
        }
    });
}

function LoadUserDetails(code) {

    $.ajax({
        url:"/UserList/GetUserDetails",
        type: "GET",
        data: {
            code: code
        },
        success: function (res) {
            $("#txtFName").val(res.firstName);
            $("#txtLName").val(res.lastName);
            $("#txtEmail").val(res.eMail);
            $("#txtContact").val(res.contactNo);
            $("#UserTypeDropDown").val(res.userType);
            $("#RoleDropDown").val(res.role_Code);
        }
    });
}
