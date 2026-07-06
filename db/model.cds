namespace my.user.mgt;

using { cuid, managed } from '@sap/cds/common';

entity UserManagement : cuid, managed {
    firstName   : String(100);
    lastName    : String(100);
key email       : String(255);
    customerId  : String(50);
    supplierId  : String(50);

    customerProjects : Association to many CustomerProjects
        on customerProjects.customerId = customerId;

    supplierProjects : Association to many SupplierProjects
        on supplierProjects.supplierId = supplierId;
}

entity CustomerProjects : cuid, managed {
    customerId         : String(50);
    projectId          : String(50);
    projectDescription : String(255);
}

entity SupplierProjects : cuid, managed {
    supplierId         : String(50);
    projectId          : String(50);
    projectDescription : String(255);
}