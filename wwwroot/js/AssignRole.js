

$(document).ready(function () {
    var mode = sessionStorage.getItem("Mode");
    var roleCode = sessionStorage.getItem("RoleCode");

    if (mode == "Edit") {
        LoadRole(roleCode);
    }
});

$("#cancleBtn").click(function (e) {
    window.location.href = "/RoleList/RoleList?t=" + new Date().getTime();
});

$("#saveBtn").click(function () {
    if (sessionStorage.getItem("Mode") == "Edit")
        UpdateRole();
    else
        SaveRole();
});

function SaveRole() {

    var roleName = $("#txtRoleName").val().trim();

    if (roleName == "") {
        alert("Please enter Role Name.");
        $("#txtRoleName").focus();
        return;
    }

    var selectedMenus = [];

    $(".form-check-input:checked").each(function () {
        selectedMenus.push($(this).val());
    });

    if (selectedMenus.length == 0) {
        alert("Please select at least one menu.");
        return;
    }

    $.ajax({
        url:'/RoleList/SaveRole',
        type: 'POST',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            roleName: roleName,
            menuString: selectedMenus.join(',')
        },
        success: function (res) {
            if (res.success) {
                alert(res.message);
                window.location.href ="/RoleList/RoleList?t=" + new Date().getTime();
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

function UpdateRole() {

    var roleName = $("#txtRoleName").val().trim();

    if (roleName == "") {
        alert("Please enter Role Name.");
        $("#txtRoleName").focus();
        return;
    }

    var selectedMenus = [];

    $(".form-check-input:checked").each(function () {
        selectedMenus.push($(this).val());
    });

    if (selectedMenus.length == 0) {
        alert("Please select at least one menu.");
        return;
    }

    $.ajax({
        url:'/RoleList/UpdateRole',
        type: 'POST',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            roleName: roleName,
            menuString: selectedMenus.join(','),
            code: sessionStorage.getItem("RoleCode")
        },
        success: function (res) {

            if (res.success) {
                alert(res.message);
                sessionStorage.removeItem("Mode");
                sessionStorage.removeItem("RoleCode");
                window.location.href = DNAME + "/RoleList/RoleList?t=" + new Date().getTime();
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

function LoadRole(code) {

    $.ajax({
        url:"/RoleList/GetRoleList",
        type: "GET",
        success: function (res) {

            var role = res.find(x => x.code == code);

            if (!role) return;

            $("#txtRoleName").val(role.rolename);

            $(".form-check-input").prop("checked", false);

            var menus = role.menustring.split(',');

            menus.forEach(function (m) {
                $('.form-check-input[value="' + m.trim() + '"]').prop("checked", true);
            });
        }
    });

}