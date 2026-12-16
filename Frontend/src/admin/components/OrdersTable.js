import React, { useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  AvatarGroup,
  Button,
  Card,
  CardHeader,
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
  DialogContentText,
  DialogActions,
  Grid,
  TextField,
  Tabs,
  Tab,
  CircularProgress
} from "@mui/material";
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from "react-redux";
import {
  ChevronDown,
  CheckCircle2,
  Truck,
  ThumbsUp,
  Trash2,
  Clock,
  Eye,
  User,
  MapPin,
  Package,
  Info,
  MessageCircle,
  Phone,
  Mail,
  ExternalLink
} from "lucide-react";

import { motion } from "framer-motion";
import { api } from "../../config/apiConfig";
import { confirmedOrder, deleteOrder, deliveredOrder, getOrders, shippedOrder } from '../../state/admin/order/Action';

const inquiryStatusConfig = {
  NEW: { label: 'New', color: 'info' },
  CONTACTED: { label: 'Contacted', color: 'warning' },
  CONVERTED: { label: 'Converted', color: 'success' },
  CLOSED: { label: 'Closed', color: 'default' },
};

const statusConfig = {
  PLACED: { label: 'Placed', color: 'info', icon: Clock },
  CONFIRMED: { label: 'Confirmed', color: 'success', icon: ThumbsUp },
  SHIPPED: { label: 'Shipped', color: 'primary', icon: Truck },
  DELIVERED: { label: 'Delivered', color: 'secondary', icon: CheckCircle2 },
  PENDING: { label: 'Pending', color: 'warning', icon: Clock },
};

const OrdersTable = () => {
  const dispatch = useDispatch();
  const { adminOrder } = useSelector((store) => store);

  const [activeTab, setActiveTab] = React.useState(0);
  const [anchorEl, setAnchorEl] = React.useState({});
  const [orderToDelete, setOrderToDelete] = React.useState(null);
  const [deleteReason, setDeleteReason] = React.useState("");
  const [selectedOrder, setSelectedOrder] = React.useState(null);

  const [inquiries, setInquiries] = React.useState([]);
  const [inquiriesLoading, setInquiriesLoading] = React.useState(false);
  const [selectedInquiry, setSelectedInquiry] = React.useState(null);
  const [inquiryAnchorEl, setInquiryAnchorEl] = React.useState({});

  const fetchInquiries = React.useCallback(async () => {
    setInquiriesLoading(true);
    try {
      const { data } = await api.get('/api/inquiries/admin');
      setInquiries(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Failed to load WhatsApp inquiries.");
    } finally {
      setInquiriesLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  const handleInquiryStatusUpdate = async (inquiryId, status) => {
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
    setInquiryAnchorEl((prev) => ({ ...prev, [inquiryId]: null }));
  };

  const handleDeleteInquiry = async (inquiryId) => {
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
  const handleClick = (event, id) => {
    setAnchorEl({ ...anchorEl, [id]: event.currentTarget });
  };

  const handleClose = (id) => {
    setAnchorEl({ ...anchorEl, [id]: null });
  };

  const handleDeleteOrder = () => {
    if (orderToDelete) {
      dispatch(deleteOrder(orderToDelete, deleteReason))
        .then(() => {
          toast.success("Order deleted successfully!");
          setDeleteReason("");
        })
        .catch(() => toast.error("Failed to delete order."));
      setOrderToDelete(null);
    }
  };

  useEffect(() => {
    dispatch(getOrders());
  }, [adminOrder.confirmed, adminOrder.shipped, adminOrder.delivered, adminOrder.deletedOrder]);

  const handleStatusUpdate = (handler, orderId, id) => {
    dispatch(handler(orderId))
      .then(() => toast.success("Order status updated!"))
      .catch(() => toast.error("Status update failed."));
    handleClose(id);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card sx={{ borderRadius: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        <Box sx={{ px: 3, pt: 2.5, pb: 0, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              {activeTab === 0 ? "Customer Orders" : "WhatsApp Inquiries"}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {activeTab === 0
                ? `Total ${adminOrder.orders?.length || 0} orders received`
                : `Total ${inquiries.length} WhatsApp inquiries tracked`}
            </Typography>
          </Box>
          <Tabs
            value={activeTab}
            onChange={(_, val) => setActiveTab(val)}
            sx={{
              '& .MuiTab-root': { textTransform: 'none', fontWeight: 700, minHeight: 44 },
              '& .MuiTabs-indicator': { bgcolor: '#3c7399', height: 3, borderRadius: '3px 3px 0 0' },
            }}
          >
            <Tab
              icon={<Package size={16} />}
              iconPosition="start"
              label={`Orders (${adminOrder.orders?.length || 0})`}
            />
            <Tab
              icon={<MessageCircle size={16} color="#25D366" />}
              iconPosition="start"
              label={`Inquiries (${inquiries.length})`}
            />
          </Tabs>
        </Box>
        <Divider />
        {activeTab === 0 ? (
        <TableContainer sx={{ overflowX: 'auto', width: '100%' }}>
          <Table sx={{ minWidth: 900 }}>
            <TableHead sx={{ bgcolor: 'var(--bg-premium)' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Items</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Customer</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Total Price</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="center">Update Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="center">Details</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {adminOrder.orders?.map((item) => {
                const status = statusConfig[item.orderStatus] || { label: item.orderStatus, color: 'default', icon: Clock };
                const StatusIcon = status.icon;

                return (
                  <TableRow key={item._id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <AvatarGroup max={3} sx={{ mr: 2 }}>
                          {item.orderItems?.map((orderItem, idx) => (
                            <Avatar
                              key={idx}
                              sx={{ width: 40, height: 40 }}
                              src={orderItem.product?.imageUrls?.[0]?.imageUrl}
                            />
                          ))}
                        </AvatarGroup>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {item.orderItems?.length} {item.orderItems?.length === 1 ? 'Item' : 'Items'}
                          </Typography>
                          <Typography variant="caption" color="textSecondary" noWrap sx={{ maxWidth: 200, display: 'block' }}>
                            {item.orderItems?.map(oi => oi.product?.title).join(", ")}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {item.user?.firstName} {item.user?.lastName}
                      </Typography>
                      <Typography variant="caption" sx={{ opacity: 0.7 }}>
                        {item.user?.email}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'var(--primary-blue)' }}>
                        ₹{item.totalPrice}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'green', fontWeight: 600 }}>
                        {item.discount}% Off
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<StatusIcon size={14} />}
                        label={status.label}
                        color={status.color}
                        size="small"
                        sx={{ fontWeight: 600, px: 1 }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={(e) => handleClick(e, item._id)}
                        endIcon={<ChevronDown size={16} />}
                        sx={{ borderRadius: '8px', textTransform: 'none' }}
                      >
                        Status
                      </Button>
                      <Menu
                        anchorEl={anchorEl[item._id]}
                        open={Boolean(anchorEl[item._id])}
                        onClose={() => handleClose(item._id)}
                        PaperProps={{
                          sx: {
                            borderRadius: '12px',
                            mt: 1,
                            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                            minWidth: 160
                          }
                        }}
                      >
                        <MenuItem
                          onClick={() => handleStatusUpdate(confirmedOrder, item._id, item._id)}
                          sx={{ gap: 1 }}
                          disabled={item.orderStatus === 'DELIVERED' || item.orderStatus === 'SHIPPED' || item.orderStatus === 'CONFIRMED'}
                        >
                          <ThumbsUp size={16} color={item.orderStatus === 'DELIVERED' || item.orderStatus === 'SHIPPED' || item.orderStatus === 'CONFIRMED' ? "#94a3b8" : "#10b981"} /> Confirmed
                        </MenuItem>
                        <MenuItem
                          onClick={() => handleStatusUpdate(shippedOrder, item._id, item._id)}
                          sx={{ gap: 1 }}
                          disabled={item.orderStatus === 'DELIVERED' || item.orderStatus === 'SHIPPED'}
                        >
                          <Truck size={16} color={item.orderStatus === 'DELIVERED' || item.orderStatus === 'SHIPPED' ? "#94a3b8" : "#3b82f6"} /> Shipped
                        </MenuItem>
                        <MenuItem
                          onClick={() => handleStatusUpdate(deliveredOrder, item._id, item._id)}
                          sx={{ gap: 1 }}
                          disabled={item.orderStatus === 'DELIVERED'}
                        >
                          <CheckCircle2 size={16} color={item.orderStatus === 'DELIVERED' ? "#94a3b8" : "#8b5cf6"} /> Delivered
                        </MenuItem>
                      </Menu>
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => setSelectedOrder(item)}
                        startIcon={<Eye size={16} />}
                        sx={{
                          borderRadius: '8px',
                          textTransform: 'none',
                          bgcolor: '#3c7399',
                          '&:hover': { bgcolor: '#a9cee5' }
                        }}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
        ) : (
        <TableContainer sx={{ overflowX: 'auto', width: '100%' }}>
          {inquiriesLoading ? (
            <Box sx={{ py: 6, display: 'flex', justifyContent: 'center' }}>
              <CircularProgress size={32} />
            </Box>
          ) : inquiries.length === 0 ? (
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <MessageCircle size={36} color="#94a3b8" style={{ margin: '0 auto 8px' }} />
              <Typography variant="body1" sx={{ fontWeight: 700, color: '#475569' }}>
                No WhatsApp inquiries yet
              </Typography>
              <Typography variant="caption" color="textSecondary">
                When customers click any WhatsApp button on the website, their inquiry will appear here.
              </Typography>
            </Box>
          ) : (
            <Table sx={{ minWidth: 950 }}>
              <TableHead sx={{ bgcolor: 'var(--bg-premium)' }}>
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
                {inquiries.map((inq) => {
                  const userObj = inq.user || inq.userInfo || {};
                  const fullName = `${userObj.firstName || ''} ${userObj.lastName || ''}`.trim() || 'Guest Visitor';
                  const isGuest = inq.userInfo?.isGuest && !inq.user;
                  const email = userObj.email || inq.userInfo?.email || 'Not provided';
                  const mobile = userObj.mobile || inq.userInfo?.mobile || '';
                  const imgSrc =
                    inq.product?.imageUrls?.[0]?.imageUrl ||
                    inq.productSnapshot?.imageUrl ||
                    '';
                  const title =
                    inq.product?.title ||
                    inq.productSnapshot?.title ||
                    'General Website Inquiry';
                  const code =
                    inq.product?.productCode ||
                    inq.productSnapshot?.productCode ||
                    '';
                  const st = inquiryStatusConfig[inq.status] || { label: inq.status || 'New', color: 'info' };

                  return (
                    <TableRow key={inq._id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {fullName}
                          </Typography>
                          <Chip
                            label={isGuest ? 'Guest' : 'User'}
                            size="small"
                            variant="outlined"
                            color={isGuest ? 'default' : 'primary'}
                            sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }}
                          />
                        </Box>
                        <Typography variant="caption" color="textSecondary" display="block">
                          {email}
                        </Typography>
                        {mobile && (
                          <Typography variant="caption" sx={{ color: '#0f766e', fontWeight: 600 }} display="block">
                            {mobile}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          {imgSrc ? (
                            <Avatar variant="rounded" src={imgSrc} sx={{ width: 42, height: 42, borderRadius: '8px' }} />
                          ) : (
                            <Avatar variant="rounded" sx={{ width: 42, height: 42, borderRadius: '8px', bgcolor: '#e0f2fe', color: '#0369a1' }}>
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
                                .join(' • ') || 'General inquiry'}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={inq.source || 'Website WhatsApp'}
                          size="small"
                          sx={{ fontWeight: 600, bgcolor: '#ecfdf5', color: '#047857' }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: '#475569' }}>
                          {inq.createdAt
                            ? new Date(inq.createdAt).toLocaleString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : 'N/A'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={st.label} color={st.color} size="small" sx={{ fontWeight: 600, px: 1 }} />
                      </TableCell>
                      <TableCell align="center">
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={(e) => setInquiryAnchorEl((prev) => ({ ...prev, [inq._id]: e.currentTarget }))}
                          endIcon={<ChevronDown size={16} />}
                          sx={{ borderRadius: '8px', textTransform: 'none' }}
                        >
                          Status
                        </Button>
                        <Menu
                          anchorEl={inquiryAnchorEl[inq._id]}
                          open={Boolean(inquiryAnchorEl[inq._id])}
                          onClose={() => setInquiryAnchorEl((prev) => ({ ...prev, [inq._id]: null }))}
                        >
                          {['NEW', 'CONTACTED', 'CONVERTED', 'CLOSED'].map((statusOpt) => (
                            <MenuItem
                              key={statusOpt}
                              disabled={inq.status === statusOpt}
                              onClick={() => handleInquiryStatusUpdate(inq._id, statusOpt)}
                            >
                              {inquiryStatusConfig[statusOpt].label}
                            </MenuItem>
                          ))}
                        </Menu>
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                          <Button
                            size="small"
                            variant="contained"
                            onClick={() => setSelectedInquiry(inq)}
                            startIcon={<Eye size={16} />}
                            sx={{
                              borderRadius: '8px',
                              textTransform: 'none',
                              bgcolor: '#3c7399',
                              '&:hover': { bgcolor: '#2b526d' }
                            }}
                          >
                            View
                          </Button>
                          <Tooltip title="Delete Inquiry">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDeleteInquiry(inq._id)}
                            >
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
        )}
      </Card>

      <Dialog
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '24px', p: 1 }
        }}
      >
        {selectedOrder && (
          <>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 900, color: '#a9cee5' }}>Order Details</Typography>
                <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600 }}>ID: {selectedOrder._id}</Typography>
              </Box>
              <Chip
                label={selectedOrder.orderStatus}
                color={statusConfig[selectedOrder.orderStatus]?.color || 'default'}
                sx={{ fontWeight: 800, borderRadius: '8px' }}
              />
            </DialogTitle>
            <Divider />
            <DialogContent>
              <Grid container spacing={4}>
                {/* Customer & Shipping Section */}
                <Grid item xs={12} md={6}>
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1, mb: 2, color: '#a9cee5' }}>
                      <User size={18} /> Customer Information
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 2, borderRadius: '16px', bgcolor: '#f8fafc' }}>
                      <Typography variant="body1" sx={{ fontWeight: 700 }}>{selectedOrder.user?.firstName} {selectedOrder.user?.lastName}</Typography>
                      <Typography variant="body2" color="textSecondary">{selectedOrder.user?.email}</Typography>
                      <Typography variant="body2" color="textSecondary">{selectedOrder.user?.mobile}</Typography>
                    </Paper>
                  </Box>

                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1, mb: 2, color: '#a9cee5' }}>
                      <MapPin size={18} /> Shipping Address
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 2, borderRadius: '16px', bgcolor: '#f0f9ff' }}>
                      {selectedOrder.shippingAddress ? (
                        <>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{(selectedOrder.shippingAddress.firstName || 'N/A')} {(selectedOrder.shippingAddress.lastName || '')}</Typography>
                          <Typography variant="body2">{selectedOrder.shippingAddress.streetAddress || 'N/A'}</Typography>
                          <Typography variant="body2">{(selectedOrder.shippingAddress.city || 'N/A')}, {(selectedOrder.shippingAddress.state || 'N/A')} - {(selectedOrder.shippingAddress.zipCode || 'N/A')}</Typography>
                          <Typography variant="body2" sx={{ mt: 1, fontWeight: 700, color: '#3c7399' }}>Mobile: {selectedOrder.shippingAddress.mobile || 'N/A'}</Typography>
                        </>
                      ) : (
                        <Typography color="error">Address not provided</Typography>
                      )}
                    </Paper>
                  </Box>
                </Grid>

                {/* Products Section */}
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1, mb: 2, color: '#a9cee5' }}>
                    <Package size={18} /> Order Items
                  </Typography>
                  <Box sx={{ maxHeight: 300, overflowY: 'auto', pr: 1 }}>
                    {selectedOrder.orderItems?.map((item, index) => (
                      <Paper key={index} variant="outlined" sx={{ p: 1.5, mb: 1.5, borderRadius: '12px', display: 'flex', gap: 2, alignItems: 'center' }}>
                        <Avatar
                          variant="rounded"
                          src={item.product?.imageUrls?.[0]?.imageUrl}
                          sx={{ width: 60, height: 60, borderRadius: '8px' }}
                        />
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700, color: '#1e293b' }}>{item.product?.title}</Typography>
                          <Typography variant="caption" color="textSecondary" display="block">
                            Qty: {item.quantity} | Size: {item.size ? `${item.size} MM` : 'N/A'} | Weight: {item.weight ? `${item.weight}g` : 'N/A'}
                          </Typography>
                          <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#3c7399' }}>₹{item.price}</Typography>
                        </Box>
                      </Paper>
                    ))}
                  </Box>

                  <Box sx={{ mt: 3, p: 2, bgcolor: '#a9cee5', borderRadius: '16px', color: '#1e3545' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Total Price</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>₹{selectedOrder.totalPrice}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Discount</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#10b981' }}>-{selectedOrder.discount}%</Typography>
                    </Box>
                    <Divider sx={{ my: 1, bgcolor: 'rgba(30, 53, 69, 0.15)' }} />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>Net Amount</Typography>
                      <Typography variant="subtitle1" sx={{ fontWeight: 900 }}>₹{selectedOrder.totalDiscountedPrice}</Typography>
                    </Box>
                  </Box>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions sx={{ p: 3 }}>
              <Button
                onClick={() => setSelectedOrder(null)}
                variant="outlined"
                sx={{ borderRadius: '10px', fontWeight: 700, textTransform: 'none', px: 4 }}
              >
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Inquiry Details Dialog */}
      <Dialog
        open={!!selectedInquiry}
        onClose={() => setSelectedInquiry(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: '24px', p: 1 } }}
      >
        {selectedInquiry && (() => {
          const userObj = selectedInquiry.user || selectedInquiry.userInfo || {};
          const fullName = `${userObj.firstName || ''} ${userObj.lastName || ''}`.trim() || 'Guest Visitor';
          const email = userObj.email || selectedInquiry.userInfo?.email || 'Not provided';
          const mobile = userObj.mobile || selectedInquiry.userInfo?.mobile || '';
          const imgSrc =
            selectedInquiry.product?.imageUrls?.[0]?.imageUrl ||
            selectedInquiry.productSnapshot?.imageUrl ||
            '';
          const title =
            selectedInquiry.product?.title ||
            selectedInquiry.productSnapshot?.title ||
            'General Website Inquiry';
          const st = inquiryStatusConfig[selectedInquiry.status] || { label: selectedInquiry.status || 'New', color: 'info' };

          return (
            <>
              <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 900, color: '#3c7399' }}>
                    WhatsApp Inquiry Details
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600 }}>
                    Source: {selectedInquiry.source} • {selectedInquiry.createdAt ? new Date(selectedInquiry.createdAt).toLocaleString('en-IN') : ''}
                  </Typography>
                </Box>
                <Chip label={st.label} color={st.color} sx={{ fontWeight: 800, borderRadius: '8px' }} />
              </DialogTitle>
              <Divider />
              <DialogContent>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1, mb: 1.5, color: '#3c7399' }}>
                      <User size={18} /> User Information
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 2, borderRadius: '16px', bgcolor: '#f8fafc', mb: 2.5 }}>
                      <Typography variant="body1" sx={{ fontWeight: 700, mb: 0.5 }}>{fullName}</Typography>
                      <Typography variant="body2" color="textSecondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.5 }}>
                        <Mail size={14} /> {email}
                      </Typography>
                      <Typography variant="body2" color="textSecondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                        <Phone size={14} /> {mobile || 'Phone not provided'}
                      </Typography>
                    </Paper>

                    <Typography variant="subtitle1" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1, mb: 1.5, color: '#3c7399' }}>
                      <Package size={18} /> What User Inquired About
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 2, borderRadius: '16px', display: 'flex', gap: 2, alignItems: 'center' }}>
                      {imgSrc && (
                        <Avatar variant="rounded" src={imgSrc} sx={{ width: 64, height: 64, borderRadius: '10px' }} />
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
                          <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#3c7399', mt: 0.5 }}>
                            {selectedInquiry.productSnapshot.priceText}
                          </Typography>
                        )}
                      </Box>
                    </Paper>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1, mb: 1.5, color: '#3c7399' }}>
                      <MessageCircle size={18} /> WhatsApp Message & Page
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 2, borderRadius: '16px', bgcolor: '#f0fdf4', mb: 2 }}>
                      <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', color: '#1e293b', lineHeight: 1.6 }}>
                        {selectedInquiry.message || 'Customer clicked WhatsApp link without prefilled product message.'}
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
                        sx={{ textTransform: 'none', fontWeight: 700 }}
                      >
                        Open Page Where User Clicked
                      </Button>
                    )}
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ p: 3, justifyContent: 'space-between' }}>
                {mobile ? (
                  <Button
                    component="a"
                    href={`https://wa.me/${mobile.replace(/\D/g, '').length === 10 ? '91' + mobile.replace(/\D/g, '') : mobile.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="contained"
                    startIcon={<MessageCircle size={16} />}
                    sx={{ bgcolor: '#25D366', '&:hover': { bgcolor: '#128C7E' }, borderRadius: '10px', fontWeight: 700, textTransform: 'none' }}
                  >
                    Reply on WhatsApp
                  </Button>
                ) : <span />}
                <Button
                  onClick={() => setSelectedInquiry(null)}
                  variant="outlined"
                  sx={{ borderRadius: '10px', fontWeight: 700, textTransform: 'none', px: 4 }}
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

export default OrdersTable;
