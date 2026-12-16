import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  Button,
  Card,
  Divider,
  Menu,
  MenuItem,
  Box,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  CircularProgress,
  TextField,
  InputAdornment
} from "@mui/material";
import { toast } from "react-toastify";
import {
  ChevronDown,
  Trash2,
  Eye,
  User,
  Package,
  MessageCircle,
  Phone,
  Mail,
  ExternalLink,
  RefreshCw,
  Search
} from "lucide-react";
import { motion } from "framer-motion";
import { api } from "../../config/apiConfig";

const inquiryStatusConfig = {
  NEW: { label: "New", color: "info" },
  CONTACTED: { label: "Contacted", color: "warning" },
  CONVERTED: { label: "Converted", color: "success" },
  CLOSED: { label: "Closed", color: "default" },
};

const InquiriesTable = () => {
  const [inquiries, setInquiries] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [selectedInquiry, setSelectedInquiry] = React.useState(null);
  const [anchorEl, setAnchorEl] = React.useState({});
  const [searchQuery, setSearchQuery] = React.useState("");

  const fetchInquiries = React.useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/inquiries/admin");
      setInquiries(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Failed to load WhatsApp inquiries.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  const handleStatusUpdate = async (inquiryId, status) => {
    try {
      const { data } = await api.put(`/api/inquiries/admin/${inquiryId}`, { status });
      setInquiries((prev) => prev.map((inq) => (inq._id === inquiryId ? data : inq)));
      if (selectedInquiry?._id === inquiryId) {
        setSelectedInquiry(data);
      }
      toast.success("Inquiry status updated!");
    } catch {
      toast.error("Failed to update inquiry status.");
    }
    setAnchorEl((prev) => ({ ...prev, [inquiryId]: null }));
  };

  const handleDelete = async (inquiryId) => {
    try {
      await api.delete(`/api/inquiries/admin/${inquiryId}`);
      setInquiries((prev) => prev.filter((inq) => inq._id !== inquiryId));
      if (selectedInquiry?._id === inquiryId) {
        setSelectedInquiry(null);
      }
      toast.success("Inquiry deleted!");
    } catch {
      toast.error("Failed to delete inquiry.");
    }
  };

  const filteredInquiries = inquiries.filter((inq) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const userObj = inq.user || inq.userInfo || {};
    const name = `${userObj.firstName || ""} ${userObj.lastName || ""}`.toLowerCase();
    const email = (userObj.email || inq.userInfo?.email || "").toLowerCase();
    const mobile = (userObj.mobile || inq.userInfo?.mobile || "").toLowerCase();
    const title = (inq.product?.title || inq.productSnapshot?.title || "").toLowerCase();
    const source = (inq.source || "").toLowerCase();
    return (
      name.includes(q) ||
      email.includes(q) ||
      mobile.includes(q) ||
      title.includes(q) ||
      source.includes(q)
    );
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card sx={{ borderRadius: "20px", boxShadow: "0 4px 20px rgba(0,0,0,0.05)", overflow: "hidden" }}>
        <Box
          sx={{
            p: 3,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, display: "flex", alignItems: "center", gap: 1 }}>
              <MessageCircle size={20} color="#25D366" /> WhatsApp Inquiries
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Total {inquiries.length} inquiries captured across the website
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
            <TextField
              size="small"
              placeholder="Search user, phone, product..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={16} color="#64748b" />
                  </InputAdornment>
                ),
                sx: { borderRadius: "10px", bgcolor: "#f8fafc" },
              }}
            />
            <Button
              variant="outlined"
              size="small"
              startIcon={<RefreshCw size={15} />}
              onClick={fetchInquiries}
              disabled={loading}
              sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 700, height: 40 }}
            >
              Refresh
            </Button>
          </Box>
        </Box>

        <Divider />

        <TableContainer sx={{ overflowX: "auto", width: "100%" }}>
          {loading ? (
            <Box sx={{ py: 8, display: "flex", justifyContent: "center" }}>
              <CircularProgress size={32} />
            </Box>
          ) : filteredInquiries.length === 0 ? (
            <Box sx={{ py: 8, textAlign: "center" }}>
              <MessageCircle size={40} color="#94a3b8" style={{ margin: "0 auto 10px" }} />
              <Typography variant="body1" sx={{ fontWeight: 700, color: "#475569" }}>
                {searchQuery ? "No matching inquiries found" : "No WhatsApp inquiries yet"}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                When any user clicks a WhatsApp button anywhere on the website, their details and inquiry will appear here.
              </Typography>
            </Box>
          ) : (
            <Table sx={{ minWidth: 950 }}>
              <TableHead sx={{ bgcolor: "var(--bg-premium)" }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>User</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Inquired About</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Source</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="center">Update Status</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredInquiries.map((inq) => {
                  const userObj = inq.user || inq.userInfo || {};
                  const fullName = `${userObj.firstName || ""} ${userObj.lastName || ""}`.trim() || "Guest Visitor";
                  const isGuest = inq.userInfo?.isGuest && !inq.user;
                  const email = userObj.email || inq.userInfo?.email || "Not provided";
                  const mobile = userObj.mobile || inq.userInfo?.mobile || "";
                  const imgSrc =
                    inq.product?.imageUrls?.[0]?.imageUrl ||
                    inq.productSnapshot?.imageUrl ||
                    "";
                  const title =
                    inq.product?.title ||
                    inq.productSnapshot?.title ||
                    "General Website Inquiry";
                  const code =
                    inq.product?.productCode ||
                    inq.productSnapshot?.productCode ||
                    "";
                  const st = inquiryStatusConfig[inq.status] || { label: inq.status || "New", color: "info" };

                  return (
                    <TableRow key={inq._id} hover>
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {fullName}
                          </Typography>
                          <Chip
                            label={isGuest ? "Guest" : "User"}
                            size="small"
                            variant="outlined"
                            color={isGuest ? "default" : "primary"}
                            sx={{ height: 20, fontSize: "0.68rem", fontWeight: 700 }}
                          />
                        </Box>
                        <Typography variant="caption" color="textSecondary" display="block">
                          {email}
                        </Typography>
                        {mobile && (
                          <Typography variant="caption" sx={{ color: "#0f766e", fontWeight: 600 }} display="block">
                            {mobile}
                          </Typography>
                        )}
                      </TableCell>

                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                          {imgSrc ? (
                            <Avatar variant="rounded" src={imgSrc} sx={{ width: 42, height: 42, borderRadius: "8px" }} />
                          ) : (
                            <Avatar variant="rounded" sx={{ width: 42, height: 42, borderRadius: "8px", bgcolor: "#e0f2fe", color: "#0369a1" }}>
                              <MessageCircle size={18} />
                            </Avatar>
                          )}
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 600, maxWidth: 230 }} noWrap>
                              {title}
                            </Typography>
                            <Typography variant="caption" color="textSecondary" display="block">
                              {[
                                code ? `Code: ${code}` : null,
                                inq.productSnapshot?.metalColor ? `Metal: ${inq.productSnapshot.metalColor}` : null,
                                inq.productSnapshot?.priceText || null,
                              ]
                                .filter(Boolean)
                                .join(" • ") || "General inquiry"}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={inq.source || "Website WhatsApp"}
                          size="small"
                          sx={{ fontWeight: 600, bgcolor: "#ecfdf5", color: "#047857" }}
                        />
                      </TableCell>

                      <TableCell>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: "#475569" }}>
                          {inq.createdAt
                            ? new Date(inq.createdAt).toLocaleString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "N/A"}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip label={st.label} color={st.color} size="small" sx={{ fontWeight: 600, px: 1 }} />
                      </TableCell>

                      <TableCell align="center">
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={(e) => setAnchorEl((prev) => ({ ...prev, [inq._id]: e.currentTarget }))}
                          endIcon={<ChevronDown size={16} />}
                          sx={{ borderRadius: "8px", textTransform: "none" }}
                        >
                          Status
                        </Button>
                        <Menu
                          anchorEl={anchorEl[inq._id]}
                          open={Boolean(anchorEl[inq._id])}
                          onClose={() => setAnchorEl((prev) => ({ ...prev, [inq._id]: null }))}
                        >
                          {["NEW", "CONTACTED", "CONVERTED", "CLOSED"].map((statusOpt) => (
                            <MenuItem
                              key={statusOpt}
                              disabled={inq.status === statusOpt}
                              onClick={() => handleStatusUpdate(inq._id, statusOpt)}
                            >
                              {inquiryStatusConfig[statusOpt].label}
                            </MenuItem>
                          ))}
                        </Menu>
                      </TableCell>

                      <TableCell align="center">
                        <Box sx={{ display: "flex", justifyContent: "center", gap: 1 }}>
                          <Button
                            size="small"
                            variant="contained"
                            onClick={() => setSelectedInquiry(inq)}
                            startIcon={<Eye size={16} />}
                            sx={{
                              borderRadius: "8px",
                              textTransform: "none",
                              bgcolor: "#3c7399",
                              "&:hover": { bgcolor: "#2b526d" },
                            }}
                          >
                            View
                          </Button>
                          <Tooltip title="Delete Inquiry">
                            <IconButton size="small" color="error" onClick={() => handleDelete(inq._id)}>
                              <Trash2 size={16} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </TableContainer>
      </Card>

      {/* Inquiry Details Dialog */}
      <Dialog
        open={!!selectedInquiry}
        onClose={() => setSelectedInquiry(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: "24px", p: 1 } }}
      >
        {selectedInquiry && (() => {
          const userObj = selectedInquiry.user || selectedInquiry.userInfo || {};
          const fullName = `${userObj.firstName || ""} ${userObj.lastName || ""}`.trim() || "Guest Visitor";
          const email = userObj.email || selectedInquiry.userInfo?.email || "Not provided";
          const mobile = userObj.mobile || selectedInquiry.userInfo?.mobile || "";
          const imgSrc =
            selectedInquiry.product?.imageUrls?.[0]?.imageUrl ||
            selectedInquiry.productSnapshot?.imageUrl ||
            "";
          const title =
            selectedInquiry.product?.title ||
            selectedInquiry.productSnapshot?.title ||
            "General Website Inquiry";
          const st = inquiryStatusConfig[selectedInquiry.status] || { label: selectedInquiry.status || "New", color: "info" };

          return (
            <>
              <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pb: 1 }}>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 900, color: "#3c7399" }}>
                    WhatsApp Inquiry Details
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#94a3b8", fontWeight: 600 }}>
                    Source: {selectedInquiry.source} •{" "}
                    {selectedInquiry.createdAt ? new Date(selectedInquiry.createdAt).toLocaleString("en-IN") : ""}
                  </Typography>
                </Box>
                <Chip label={st.label} color={st.color} sx={{ fontWeight: 800, borderRadius: "8px" }} />
              </DialogTitle>
              <Divider />
              <DialogContent>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, display: "flex", alignItems: "center", gap: 1, mb: 1.5, color: "#3c7399" }}>
                      <User size={18} /> User Information
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 2, borderRadius: "16px", bgcolor: "#f8fafc", mb: 2.5 }}>
                      <Typography variant="body1" sx={{ fontWeight: 700, mb: 0.5 }}>{fullName}</Typography>
                      <Typography variant="body2" color="textSecondary" sx={{ display: "flex", alignItems: "center", gap: 0.8, mb: 0.5 }}>
                        <Mail size={14} /> {email}
                      </Typography>
                      <Typography variant="body2" color="textSecondary" sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
                        <Phone size={14} /> {mobile || "Phone not provided"}
                      </Typography>
                    </Paper>

                    <Typography variant="subtitle1" sx={{ fontWeight: 800, display: "flex", alignItems: "center", gap: 1, mb: 1.5, color: "#3c7399" }}>
                      <Package size={18} /> What User Inquired About
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 2, borderRadius: "16px", display: "flex", gap: 2, alignItems: "center" }}>
                      {imgSrc && (
                        <Avatar variant="rounded" src={imgSrc} sx={{ width: 64, height: 64, borderRadius: "10px" }} />
                      )}
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 700 }}>{title}</Typography>
                        {(selectedInquiry.product?.productCode || selectedInquiry.productSnapshot?.productCode) && (
                          <Typography variant="caption" color="textSecondary" display="block">
                            Code: {selectedInquiry.product?.productCode || selectedInquiry.productSnapshot?.productCode}
                          </Typography>
                        )}
                        {selectedInquiry.productSnapshot?.metalColor && (
                          <Typography variant="caption" color="textSecondary" display="block">
                            Metal: {selectedInquiry.productSnapshot.metalColor}
                          </Typography>
                        )}
                        {selectedInquiry.productSnapshot?.priceText && (
                          <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#3c7399", mt: 0.5 }}>
                            {selectedInquiry.productSnapshot.priceText}
                          </Typography>
                        )}
                      </Box>
                    </Paper>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, display: "flex", alignItems: "center", gap: 1, mb: 1.5, color: "#3c7399" }}>
                      <MessageCircle size={18} /> WhatsApp Message & Page
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 2, borderRadius: "16px", bgcolor: "#f0fdf4", mb: 2 }}>
                      <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", color: "#1e293b", lineHeight: 1.6 }}>
                        {selectedInquiry.message || "Customer clicked WhatsApp link without prefilled product message."}
                      </Typography>
                    </Paper>
                    {selectedInquiry.pageUrl && (
                      <Button
                        size="small"
                        component="a"
                        href={selectedInquiry.pageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        endIcon={<ExternalLink size={14} />}
                        sx={{ textTransform: "none", fontWeight: 700 }}
                      >
                        Open Page Where User Clicked
                      </Button>
                    )}
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ p: 3, justifyContent: "space-between" }}>
                {mobile ? (
                  <Button
                    component="a"
                    href={`https://wa.me/${mobile.replace(/\D/g, "").length === 10 ? "91" + mobile.replace(/\D/g, "") : mobile.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="contained"
                    startIcon={<MessageCircle size={16} />}
                    sx={{ bgcolor: "#25D366", "&:hover": { bgcolor: "#128C7E" }, borderRadius: "10px", fontWeight: 700, textTransform: "none" }}
                  >
                    Reply on WhatsApp
                  </Button>
                ) : (
                  <span />
                )}
                <Button
                  onClick={() => setSelectedInquiry(null)}
                  variant="outlined"
                  sx={{ borderRadius: "10px", fontWeight: 700, textTransform: "none", px: 4 }}
                >
                  Close
                </Button>
              </DialogActions>
            </>
          );
        })()}
      </Dialog>
    </motion.div>
  );
};

export default InquiriesTable;
