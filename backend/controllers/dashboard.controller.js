import Item from "../models/Item.js";

export const getDashboardStats = async (req, res) => {
  try {
    const [totalReports, lostItems, foundItems, openReports, returnedItems] =
      await Promise.all([
        Item.countDocuments(),
        Item.countDocuments({ reportType: "Lost" }),
        Item.countDocuments({ reportType: "Found" }),
        Item.countDocuments({ status: "Open" }),
        Item.countDocuments({ status: "Returned" }),
      ]);

    res.json({
      totalReports,
      lostItems,
      foundItems,
      openReports,
      returnedItems,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
