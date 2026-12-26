use serde::Serialize;
use thiserror::Error;

use crate::tr;

#[derive(Debug, Error)]
pub enum AppError {
    #[error("{label}: {0}", label = tr!("Dosya hatası", "I/O error"))]
    Io(#[from] std::io::Error),

    #[error("{label}: {0}", label = tr!("XML hatası", "XML error"))]
    Xml(String),

    #[error("{label}: {0}", label = tr!("Yol bulunamadı", "Path not found"))]
    PathNotFound(String),

    #[error("{label}: {0}", label = tr!("Geçersiz yapılandırma", "Invalid configuration"))]
    InvalidConfig(String),

    #[error("{label}: {0}", label = tr!("Geçersiz giriş", "Invalid input"))]
    InvalidInput(String),

    #[error("{label}: {0}", label = tr!("Ağ hatası", "Network error"))]
    Network(String),

    #[error("{label}: {0}", label = tr!("İşlem hatası", "Process error"))]
    Process(String),

    #[error("{label}: {0}", label = tr!("İşlem iptal edildi", "Operation cancelled"))]
    Cancelled(String),

    #[error("{label}: {0}", label = tr!("Dahili hata", "Internal error"))]
    Internal(String),
}

impl AppError {
    pub fn code(&self) -> &'static str {
        match self {
            AppError::Io(_) => "IO_ERROR",
            AppError::Xml(_) => "XML_ERROR",
            AppError::PathNotFound(_) => "PATH_NOT_FOUND",
            AppError::InvalidConfig(_) => "INVALID_CONFIG",
            AppError::InvalidInput(_) => "INVALID_INPUT",
            AppError::Network(_) => "NETWORK_ERROR",
            AppError::Process(_) => "PROCESS_ERROR",
            AppError::Cancelled(_) => "CANCELLED",
            AppError::Internal(_) => "INTERNAL_ERROR",
        }
    }
}

impl From<quick_xml::Error> for AppError {
    fn from(err: quick_xml::Error) -> Self {
        AppError::Xml(err.to_string())
    }
}

impl From<reqwest::Error> for AppError {
    fn from(err: reqwest::Error) -> Self {
        AppError::Network(err.to_string())
    }
}

impl From<serde_json::Error> for AppError {
    fn from(err: serde_json::Error) -> Self {
        AppError::InvalidConfig(err.to_string())
    }
}

impl Serialize for AppError {
    fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: serde::Serializer,
    {
        #[derive(Serialize)]
        struct ErrorPayload<'a> {
            code: &'a str,
            message: String,
        }

        let payload = ErrorPayload {
            code: self.code(),
            message: self.to_string(),
        };
        payload.serialize(serializer)
    }
}
