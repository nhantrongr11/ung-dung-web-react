import MapView from "./MapView";

function Footer({
  showMap,
  selectedLocation,
  attachedLocation,
  onLocationChange,
  onUseLocationForPost,
  onClearAttachedLocation,
}) {
  const activeCoord = attachedLocation || selectedLocation;

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-info">
          <p className="footer-title">Letters Social Mini</p>
          <p className="footer-desc">
            Ứng dụng mạng xã hội mini hỗ trợ đăng bài, thả tim, bình luận và
            đính kèm vị trí trực tiếp trên bản đồ.
          </p>

          <div className="footer-details">
            <p>
              <strong>Thực hiện:</strong> Nguyễn Huỳnh Trọng Nhân — MSSV: 501250405
            </p>
            <p>
              <strong>Môn học:</strong> Ứng dụng Web · Trường Cao đẳng CNTT (ITC)
            </p>
            <p>
              <strong>Công nghệ:</strong> React, Vite, CSS, Mapbox GL JS
            </p>
          </div>

          {showMap && (
            <div className="footer-map-meta">
              <p className="footer-coords">
                {activeCoord
                  ? `Tọa độ đang chọn: ${activeCoord.lat.toFixed(5)}, ${activeCoord.lng.toFixed(5)}`
                  : "Tìm địa điểm hoặc bấm lên bản đồ để chọn vị trí."}
              </p>
              <div className="footer-actions">
                {selectedLocation && onUseLocationForPost && (
                  <button type="button" onClick={onUseLocationForPost}>
                    Dùng vị trí này
                  </button>
                )}
                {attachedLocation && onClearAttachedLocation && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={onClearAttachedLocation}
                  >
                    Bỏ đính kèm
                  </button>
                )}
              </div>
            </div>
          )}

          <p className="footer-copy">© 2026 Letters Social Mini</p>
        </div>

        {showMap && (
          <div className="footer-map-box" aria-label="Bản đồ mini ở chân trang">
            <MapView
              selectedLocation={selectedLocation}
              onLocationChange={onLocationChange}
            />
          </div>
        )}
      </div>
    </footer>
  );
}

export default Footer;
