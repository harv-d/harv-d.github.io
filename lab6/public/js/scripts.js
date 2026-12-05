//confirm record deletion
function confirmDelete(recordType) {

    return confirm(
        `Are you sure you want to delete this ${recordType}?`
    );

}